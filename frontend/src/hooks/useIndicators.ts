import { useMemo } from 'react'
import type { Candle } from '@/types'
import { calculateAllIndicators, IndicatorValues } from '@/utils/indicators'

export function useIndicators(candles: Candle[]): IndicatorValues {
  return useMemo(() => {
    if (candles.length === 0) {
      return {
        rsi: 0,
        macd: { macdLine: 0, signalLine: 0, histogram: 0 },
        bollinger: { upper: 0, middle: 0, lower: 0 },
        ema20: 0,
        ema50: 0,
        sma20: 0,
        sma50: 0,
        vwap: 0,
      }
    }
    return calculateAllIndicators(candles)
  }, [candles])
}
