import { useState, useEffect, useRef, useCallback } from 'react'
import { getCandles, CandleResponse, Candle } from '@/services/marketApi'
import { useSocket, QuoteUpdatePayload } from '@/context/SocketContext'

// ─── Types ────────────────────────────────────────────────────────────────────

interface UseChartDataProps {
  symbol: string
  resolution: string
}

interface CandleCache {
  data: Candle[]
  timestamp: number
  lastTickTime: number
}

// ─── Cache Management ─────────────────────────────────────────────────────────

/** Global cache: Map<symbol, Map<resolution, CandleCache>> */
const candleCache = new Map<string, Map<string, CandleCache>>()

const CACHE_TTL_MS = 5 * 60 * 1000 // 5 minutes
const STALE_TICK_THRESHOLD_MS = 30 * 1000 // 30 seconds

// ─── Get Cached Candles ───────────────────────────────────────────────────────

function getCachedCandles(
  symbol: string,
  resolution: string
): CandleCache | null {
  const symbolCache = candleCache.get(symbol)
  if (!symbolCache) return null

  const cache = symbolCache.get(resolution)
  if (!cache) return null

  // Check if cache is still valid
  const now = Date.now()
  if (now - cache.timestamp > CACHE_TTL_MS) {
    // Invalidate stale cache
    symbolCache.delete(resolution)
    return null
  }

  return cache
}

// ─── Set Cached Candles ───────────────────────────────────────────────────────

function setCachedCandles(
  symbol: string,
  resolution: string,
  data: Candle[]
): void {
  let symbolCache = candleCache.get(symbol)
  if (!symbolCache) {
    symbolCache = new Map()
    candleCache.set(symbol, symbolCache)
  }

  symbolCache.set(resolution, {
    data: [...data], // Clone array
    timestamp: Date.now(),
    lastTickTime: Date.now(),
  })
}

// ─── Update candle with tick data ─────────────────────────────────────────────

function updateCandleWithTick(
  candles: Candle[],
  tick: QuoteUpdatePayload,
  resolution: string
): Candle[] {
  if (candles.length === 0) return candles

  // For simplicity, update the last candle with new close price
  // In production, this would properly merge ticks based on candle interval
  const updated = [...candles]
  const lastCandle = updated[updated.length - 1]

  if (lastCandle) {
    updated[updated.length - 1] = {
      ...lastCandle,
      close: tick.price || lastCandle.close,
      high: Math.max(lastCandle.high, tick.price || lastCandle.high),
      low: Math.min(lastCandle.low, tick.price || lastCandle.low),
    }
  }

  return updated
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useChartData({ symbol, resolution }: UseChartDataProps) {
  const [data, setData] = useState<Candle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const { socket } = useSocket()
  const tickCountRef = useRef(0)
  const pendingUpdateRef = useRef(false)

  // ── Fetch candles from API (with cache) ────────────────────────────────

  const fetchCandles = useCallback(async () => {
    try {
      // Check cache first
      const cached = getCachedCandles(symbol, resolution)
      if (cached) {
        console.log(`[useChartData] Cache hit ${symbol}/${resolution}: ${cached.data.length} candles`)
        setData(cached.data)
        setError(null)
        setLoading(false)
        return
      }

      setLoading(true)
      console.log(`[useChartData] Fetching ${symbol} resolution=${resolution}`)

      const response = await getCandles(symbol, resolution)
      const candleData = response.data ?? []

      console.log(`[useChartData] Got ${candleData.length} candles`)
      if (candleData.length > 0) {
        console.log('[useChartData] First candle:', candleData[0])
        console.log('[useChartData] Last candle:', candleData[candleData.length - 1])
      } else {
        console.warn('[useChartData] API returned 0 candles!')
      }

      setCachedCandles(symbol, resolution, candleData)
      setData(candleData)
      setError(null)
    } catch (err: any) {
      // 404 = Finnhub returned no_data for this symbol/resolution — not a hard error
      if (err?.response?.status === 404) {
        console.warn(`[useChartData] No data available for ${symbol} @ ${resolution} — showing empty chart`)
        setData([])
        setError(null)
      } else {
        console.error(`[useChartData] Fetch error for ${symbol}:`, err)
        setError(`Failed to load ${symbol} chart data`)
      }
    } finally {
      setLoading(false)
    }
  }, [symbol, resolution])

  // ── Initial fetch ──────────────────────────────────────────────────────

  useEffect(() => {
    fetchCandles()
  }, [symbol, resolution, fetchCandles])

  // ── Listen for realtime ticks from websocket ───────────────────────────

  useEffect(() => {
    if (!socket) return

    const handleQuoteUpdate = (payload: QuoteUpdatePayload) => {
      // Only process ticks for the current symbol
      if (payload.symbol !== symbol) return

      setData((prevCandles) => {
        if (prevCandles.length === 0) return prevCandles

        // Update last candle with tick data
        const updated = updateCandleWithTick(prevCandles, payload, resolution)

        // Update cache with merged data
        setCachedCandles(symbol, resolution, updated)

        tickCountRef.current++
        return updated
      })
    }

    socket.on('quote:update', handleQuoteUpdate)

    return () => {
      socket.off('quote:update', handleQuoteUpdate)
    }
  }, [socket, symbol, resolution])

  // ── Expose tick count for debugging ────────────────────────────────────

  return {
    data,
    loading,
    error,
    tickCount: tickCountRef.current,
  }
}
