import React, { useEffect, useRef, useMemo } from 'react'
import {
  createChart,
  ColorType,
  IChartApi,
  ISeriesApi,
  CandlestickData,
  HistogramData,
  CandlestickSeries,
  HistogramSeries,
  TickMarkType,
  Time,
} from 'lightweight-charts'
import type { Candle } from '@/types'

// ─── Types ────────────────────────────────────────────────────────────────────

interface TradingChartProps {
  /** Chart data: array of candles */
  candles: Candle[]
  /** Symbol being displayed */
  symbol: string
  /** Is data currently loading? */
  loading?: boolean
  /** Chart height in pixels */
  height?: number
  /** Optional overlay indicators */
  indicators?: ChartIndicator[]
  /** Callback when chart is initialized */
  onChartReady?: (chart: IChartApi) => void
}

interface ChartIndicator {
  type: 'RSI' | 'EMA' | 'SMA' | 'MACD' | 'BOLLINGER_BANDS'
  data?: unknown
  visible?: boolean
}

// ─── Professional Theme ───────────────────────────────────────────────────────

const THEME = {
  background: '#09090b',
  gridText: '#71717a',
  gridLine: 'rgba(255, 255, 255, 0.04)',
  bullCandle: '#22c55e',
  bearCandle: '#ef4444',
  wickColor: '#52525b',
  volumeUpColor: 'rgba(34, 197, 94, 0.15)',
  volumeDownColor: 'rgba(239, 68, 68, 0.15)',
  textColor: '#a1a1aa',
  borderColor: 'rgba(255, 255, 255, 0.06)',
}

// ─── TradingChart Component ───────────────────────────────────────────────────

export const TradingChart = React.forwardRef<IChartApi | null, TradingChartProps>(
  (
    {
      candles,
      symbol,
      loading = false,
      height = 500,
      indicators = [],
      onChartReady,
    },
    ref
  ) => {
    const chartContainerRef = useRef<HTMLDivElement>(null)
    const chartRef = useRef<IChartApi | null>(null)
    const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
    const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null)
    // Guard against React Strict Mode double-invoke destroying/recreating the chart
    const initializedRef = useRef(false)

    // ── Format candles for Lightweight Charts ──────────────────────────────

    const chartData = useMemo(() => {
      if (!candles || candles.length === 0) return []

      console.log('[TradingChart] Building chartData from', candles.length, 'candles')
      console.log('[TradingChart] First raw candle:', candles[0])

      return candles.map((candle) => ({
        // Finnhub timestamps are UNIX seconds — do NOT divide by 1000
        time: candle.timestamp as unknown as Time,
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
      } as CandlestickData))
    }, [candles])

    const volumeData = useMemo(() => {
      if (!candles || candles.length === 0) return []

      return candles.map((candle) => ({
        time: candle.timestamp as unknown as Time,
        value: candle.volume,
        color:
          candle.close >= candle.open
            ? THEME.volumeUpColor
            : THEME.volumeDownColor,
      } as HistogramData))
    }, [candles])

    // ── Initialize chart ───────────────────────────────────────────────────
    // Runs once; the initializedRef guard prevents React Strict Mode
    // double-mount from destroying and re-creating the chart mid-flight.

    useEffect(() => {
      if (!chartContainerRef.current) return
      if (initializedRef.current) return   // already initialized — skip
      initializedRef.current = true

      console.log('[TradingChart] Initializing chart...')

      let chart: IChartApi

      try {
        chart = createChart(chartContainerRef.current, {
          autoSize: true,
          layout: {
            background: { type: ColorType.Solid, color: THEME.background },
            textColor: THEME.textColor,
          },
          height,
          grid: {
            horzLines: { color: THEME.gridLine, visible: true },
            vertLines: { color: THEME.gridLine, visible: true },
          },
          timeScale: {
            timeVisible: true,
            secondsVisible: false,
            borderColor: THEME.borderColor,
            tickMarkFormatter: (
              time: Time,
              _type: TickMarkType,
              _locale: string
            ) => {
              const date = new Date((time as number) * 1000)
              return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })
            },
          },
          rightPriceScale: {
            borderColor: THEME.borderColor,
            scaleMargins: { top: 0.1, bottom: 0.25 },
            textColor: THEME.gridText,
          },
        })

        // Candlestick series — v5 API
        const candleSeries = chart.addSeries(CandlestickSeries, {
          upColor: THEME.bullCandle,
          downColor: THEME.bearCandle,
          borderUpColor: THEME.bullCandle,
          borderDownColor: THEME.bearCandle,
          wickUpColor: THEME.wickColor,
          wickDownColor: THEME.wickColor,
        })

        // Volume histogram series — v5 API
        const volumeSeries = chart.addSeries(HistogramSeries, {
          color: THEME.volumeUpColor,
          priceFormat: { type: 'volume' },
          priceScaleId: 'volume',
        })

        chart.priceScale('volume').applyOptions({
          scaleMargins: { top: 0.8, bottom: 0 },
          visible: false,
        })

        chartRef.current = chart
        candleSeriesRef.current = candleSeries
        volumeSeriesRef.current = volumeSeries

        console.log('[TradingChart] Chart + series created successfully')

        // Expose chart instance
        if (ref && typeof ref !== 'function') ref.current = chart
        if (onChartReady) onChartReady(chart)

      } catch (err) {
        console.error('[TradingChart] Init error:', err)
        initializedRef.current = false  // allow retry
        return
      }

      return () => {
        // Only truly destroy on unmount (not Strict Mode double-invoke)
        // We use initializedRef so the second effect call is skipped entirely.
        // On real unmount, reset so the component could be remounted cleanly.
        if (chartRef.current) {
          chartRef.current.remove()
          chartRef.current = null
          candleSeriesRef.current = null
          volumeSeriesRef.current = null
          initializedRef.current = false
        }
      }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // ── Push candle data to the chart ──────────────────────────────────────

    useEffect(() => {
      if (!candleSeriesRef.current) {
        console.warn('[TradingChart] setData skipped — series not ready yet')
        return
      }
      if (chartData.length === 0) {
        console.warn('[TradingChart] setData skipped — chartData is empty')
        return
      }

      try {
        console.log(`[TradingChart] setData() → ${chartData.length} candles`)
        console.log(`[TradingChart] time range: ${chartData[0].time} → ${chartData[chartData.length - 1].time}`)
        candleSeriesRef.current.setData(chartData)
        chartRef.current?.timeScale().fitContent()
        console.log('[TradingChart] fitContent() done')
      } catch (err) {
        console.error('[TradingChart] setData error:', err)
      }
    }, [chartData])

    // ── Push volume data ───────────────────────────────────────────────────

    useEffect(() => {
      if (!volumeSeriesRef.current || volumeData.length === 0) return
      try {
        volumeSeriesRef.current.setData(volumeData)
      } catch (err) {
        console.error('[TradingChart] volume setData error:', err)
      }
    }, [volumeData])

    // ── Render ─────────────────────────────────────────────────────────────

    return (
      <div
        ref={chartContainerRef}
        style={{
          width: '100%',
          height: `${height}px`,
          position: 'relative',
          backgroundColor: THEME.background,
          borderRadius: '0.375rem',
          border: `1px solid ${THEME.borderColor}`,
          overflow: 'hidden',
        }}
        className="trading-chart"
      >
        {loading && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(0,0,0,0.4)',
              borderRadius: '0.375rem',
              zIndex: 10,
            }}
          >
            <div style={{ color: '#a1a1aa', fontSize: '0.875rem' }}>
              Loading chart data…
            </div>
          </div>
        )}
      </div>
    )
  }
)

TradingChart.displayName = 'TradingChart'

export default TradingChart
