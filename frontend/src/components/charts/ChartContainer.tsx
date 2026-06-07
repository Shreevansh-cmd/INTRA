import React, { useState, useRef, useCallback, useMemo } from 'react'
import { RefreshCw, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react'
import TradingChart from './TradingChart'
import { useChartData } from '@/hooks/useChartData'
import { useSocket } from '@/context/SocketContext'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { IChartApi } from 'lightweight-charts'

// ─── Types ────────────────────────────────────────────────────────────────────

interface ChartContainerProps {
  /** Initial symbol to display */
  initialSymbol?: string
  /** Initial timeframe */
  initialTimeframe?: string
  /** Chart height */
  height?: number
}

// ─── Constants ────────────────────────────────────────────────────────────────

const SUPPORTED_SYMBOLS = ['AAPL', 'MSFT', 'TSLA', 'NVDA', 'AMZN']

const TIMEFRAME_RESOLUTIONS = {
  '1m': '5',   // Finnhub free tier: minimum supported resolution is 5
  '5m': '5',
  '15m': '15',
  '30m': '30',
  '1h': '60',
  '4h': '240',
  '1D': 'D',
} as const

type Timeframe = keyof typeof TIMEFRAME_RESOLUTIONS

// ─── ChartContainer Component ─────────────────────────────────────────────────

export const ChartContainer = React.forwardRef<
  IChartApi | null,
  ChartContainerProps
>(
  (
    {
      initialSymbol = 'AAPL',
      initialTimeframe = '5m',
      height = 500,
    },
    ref
  ) => {
    // ── State ──────────────────────────────────────────────────────────────

    const [symbol, setSymbol] = useState<string>(initialSymbol)
    const [timeframe, setTimeframe] = useState<Timeframe>(
      initialTimeframe as Timeframe
    )
    // Use a ref (not state) to hold the chart API instance
    const chartApiRef = useRef<IChartApi | null>(null)

    // ── Hooks ──────────────────────────────────────────────────────────────

    const { data: candles, loading, error } = useChartData({
      symbol,
      resolution: TIMEFRAME_RESOLUTIONS[timeframe],
    })

    const { streamStatus, subscribeSymbol, unsubscribeSymbol } = useSocket()

    // ── Side effects: Symbol subscription ──────────────────────────────────

    React.useEffect(() => {
      subscribeSymbol(symbol)
      return () => {
        unsubscribeSymbol(symbol)
      }
    }, [symbol, subscribeSymbol, unsubscribeSymbol])

    // ── Event handlers ─────────────────────────────────────────────────────

    const handleSymbolChange = useCallback(
      (newSymbol: string) => {
        setSymbol(newSymbol.toUpperCase())
      },
      []
    )

    const handleTimeframeChange = useCallback((tf: Timeframe) => {
      setTimeframe(tf)
    }, [])

    const handleReset = useCallback(() => {
      if (chartApiRef.current) {
        chartApiRef.current.timeScale().fitContent()
      }
    }, [])

    const handleZoomIn = useCallback(() => {
      if (chartApiRef.current) {
        const timeScale = chartApiRef.current.timeScale()
        const visibleRange = timeScale.getVisibleRange()
        if (visibleRange) {
          // Cast Time to number for arithmetic (our timestamps are always Unix seconds)
          const from = visibleRange.from as unknown as number
          const to = visibleRange.to as unknown as number
          const diff = (to - from) / 4
          timeScale.setVisibleRange({
            from: (from + diff) as any,
            to: (to - diff) as any,
          })
        }
      }
    }, [])

    const handleZoomOut = useCallback(() => {
      if (chartApiRef.current) {
        const timeScale = chartApiRef.current.timeScale()
        const visibleRange = timeScale.getVisibleRange()
        if (visibleRange) {
          // Cast Time to number for arithmetic (our timestamps are always Unix seconds)
          const from = visibleRange.from as unknown as number
          const to = visibleRange.to as unknown as number
          const diff = (to - from) / 2
          timeScale.setVisibleRange({
            from: (from - diff) as any,
            to: (to + diff) as any,
          })
        }
      }
    }, [])

    const handleFitContent = useCallback(() => {
      if (chartApiRef.current) {
        chartApiRef.current.timeScale().fitContent()
      }
    }, [])

    // Expose the chart API via the forwarded ref
    React.useImperativeHandle(ref, () => chartApiRef.current as IChartApi, [chartApiRef])

    // ── Memoized stream status badge ───────────────────────────────────────

    const streamStatusColor = useMemo(() => {
      switch (streamStatus) {
        case 'connected':
          return 'bg-green-500/20 text-green-400 border-green-500/30'
        case 'connecting':
          return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
        case 'disconnected':
          return 'bg-red-500/20 text-red-400 border-red-500/30'
        default:
          return 'bg-gray-500/20 text-gray-400 border-gray-500/30'
      }
    }, [streamStatus])

    return (
      <Card className="bg-zinc-950 border-zinc-800">
        <CardContent className="p-0">
          {/* ── Toolbar ────────────────────────────────────────────────────── */}
          <div className="border-b border-zinc-800 bg-black/30 backdrop-blur-sm p-3 flex items-center justify-between gap-4 flex-wrap">
            {/* Symbol Selector */}
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-zinc-400">Symbol</label>
              <select
                value={symbol}
                onChange={(e) => handleSymbolChange(e.target.value)}
                className="px-2 py-1 text-xs bg-zinc-900 border border-zinc-700 rounded text-zinc-200 hover:border-zinc-600 focus:outline-none focus:border-zinc-500 cursor-pointer"
              >
                {SUPPORTED_SYMBOLS.map((sym) => (
                  <option key={sym} value={sym}>
                    {sym}
                  </option>
                ))}
              </select>
            </div>

            {/* Timeframe Selector */}
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-zinc-400">
                Timeframe
              </label>
              <div className="flex gap-1">
                {(
                  Object.keys(TIMEFRAME_RESOLUTIONS) as Timeframe[]
                ).map((tf) => (
                  <button
                    key={tf}
                    onClick={() => handleTimeframeChange(tf)}
                    className={`px-2 py-1 text-xs font-medium rounded transition-colors ${
                      timeframe === tf
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                        : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 border border-zinc-700 hover:border-zinc-600'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            {/* Chart Controls */}
            <div className="flex items-center gap-1 ml-auto">
              <Button
                size="sm"
                variant="outline"
                className="h-7 w-7 p-0 bg-zinc-900 border-zinc-700 hover:bg-zinc-800"
                onClick={handleZoomIn}
                title="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </Button>

              <Button
                size="sm"
                variant="outline"
                className="h-7 w-7 p-0 bg-zinc-900 border-zinc-700 hover:bg-zinc-800"
                onClick={handleZoomOut}
                title="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </Button>

              <Button
                size="sm"
                variant="outline"
                className="h-7 w-7 p-0 bg-zinc-900 border-zinc-700 hover:bg-zinc-800"
                onClick={handleReset}
                title="Reset zoom"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </Button>

              <Button
                size="sm"
                variant="outline"
                className="h-7 w-7 p-0 bg-zinc-900 border-zinc-700 hover:bg-zinc-800"
                onClick={handleFitContent}
                title="Fit content"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </Button>
            </div>

            {/* Stream Status Badge */}
            <div
              className={`ml-auto px-2 py-1 text-xs font-medium rounded-full border ${streamStatusColor}`}
            >
              {streamStatus === 'connected' && (
                <>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-400 mr-1.5 animate-pulse" />
                  Live
                </>
              )}
              {streamStatus === 'connecting' && (
                <>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-yellow-400 mr-1.5 animate-pulse" />
                  Connecting
                </>
              )}
              {streamStatus === 'disconnected' && (
                <>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-400 mr-1.5" />
                  Offline
                </>
              )}
            </div>
          </div>

          {/* ── Chart Area ────────────────────────────────────────────────── */}
          <div className="p-4 bg-zinc-950">
            {error && (
              <div className="mb-4 p-3 rounded bg-red-500/10 border border-red-500/20 text-sm text-red-400">
                {error}
              </div>
            )}

            <TradingChart
              candles={candles}
              symbol={symbol}
              loading={loading}
              height={height}
              onChartReady={(chart) => {
                chartApiRef.current = chart
              }}
            />
          </div>
        </CardContent>
      </Card>
    )
  }
)

ChartContainer.displayName = 'ChartContainer'

export default ChartContainer
