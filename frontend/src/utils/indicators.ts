import type { Candle } from '@/types'

// RSI (Relative Strength Index)
export function calculateRSI(candles: Candle[], period: number = 14): number {
  if (candles.length < period + 1) return 0

  let gains = 0
  let losses = 0

  for (let i = candles.length - period; i < candles.length; i++) {
    const change = candles[i].close - candles[i - 1].close
    if (change > 0) {
      gains += change
    } else {
      losses += Math.abs(change)
    }
  }

  const avgGain = gains / period
  const avgLoss = losses / period
  const rs = avgGain / (avgLoss || 1)
  const rsi = 100 - 100 / (1 + rs)

  return isNaN(rsi) ? 0 : rsi
}

// EMA (Exponential Moving Average)
export function calculateEMA(candles: Candle[], period: number): number {
  if (candles.length < period) return 0

  const multiplier = 2 / (period + 1)
  let ema = candles.slice(0, period).reduce((sum, c) => sum + c.close, 0) / period

  for (let i = period; i < candles.length; i++) {
    ema = candles[i].close * multiplier + ema * (1 - multiplier)
  }

  return ema
}

// SMA (Simple Moving Average)
export function calculateSMA(candles: Candle[], period: number): number {
  if (candles.length < period) return 0

  const sum = candles
    .slice(-period)
    .reduce((acc, candle) => acc + candle.close, 0)

  return sum / period
}

// MACD (Moving Average Convergence Divergence)
export function calculateMACD(candles: Candle[]) {
  if (candles.length < 26) {
    return { macdLine: 0, signalLine: 0, histogram: 0 }
  }

  const ema12 = calculateEMA(candles, 12)
  const ema26 = calculateEMA(candles, 26)
  const macdLine = ema12 - ema26

  // Calculate signal line (9-period EMA of MACD)
  const macdValues: number[] = []
  for (let i = 25; i < candles.length; i++) {
    const ema12Temp = calculateEMA(candles.slice(0, i + 1), 12)
    const ema26Temp = calculateEMA(candles.slice(0, i + 1), 26)
    macdValues.push(ema12Temp - ema26Temp)
  }

  // Simple signal line for now (9-period SMA of MACD)
  const signalLine =
    macdValues.length >= 9
      ? macdValues.slice(-9).reduce((a, b) => a + b, 0) / 9
      : macdLine

  const histogram = macdLine - signalLine

  return {
    macdLine: parseFloat(macdLine.toFixed(4)),
    signalLine: parseFloat(signalLine.toFixed(4)),
    histogram: parseFloat(histogram.toFixed(4)),
  }
}

// Bollinger Bands
export function calculateBollingerBands(candles: Candle[], period: number = 20) {
  if (candles.length < period) {
    return { upper: 0, middle: 0, lower: 0 }
  }

  const sma = calculateSMA(candles, period)
  const closes = candles.slice(-period).map(c => c.close)

  // Standard deviation
  const variance =
    closes.reduce((sum, close) => sum + Math.pow(close - sma, 2), 0) / period
  const stdDev = Math.sqrt(variance)

  const upper = sma + stdDev * 2
  const lower = sma - stdDev * 2

  return {
    upper: parseFloat(upper.toFixed(2)),
    middle: parseFloat(sma.toFixed(2)),
    lower: parseFloat(lower.toFixed(2)),
  }
}

// VWAP (Volume Weighted Average Price)
export function calculateVWAP(candles: Candle[]): number {
  if (candles.length === 0) return 0

  let cumulativeVolumePrice = 0
  let cumulativeVolume = 0

  for (const candle of candles) {
    const typicalPrice = (candle.high + candle.low + candle.close) / 3
    cumulativeVolumePrice += typicalPrice * candle.volume
    cumulativeVolume += candle.volume
  }

  return cumulativeVolume > 0 ? cumulativeVolumePrice / cumulativeVolume : 0
}

// All indicators bundle
export interface IndicatorValues {
  rsi: number
  macd: {
    macdLine: number
    signalLine: number
    histogram: number
  }
  bollinger: {
    upper: number
    middle: number
    lower: number
  }
  ema20: number
  ema50: number
  sma20: number
  sma50: number
  vwap: number
}

export function calculateAllIndicators(candles: Candle[]): IndicatorValues {
  return {
    rsi: calculateRSI(candles, 14),
    macd: calculateMACD(candles),
    bollinger: calculateBollingerBands(candles, 20),
    ema20: calculateEMA(candles, 20),
    ema50: calculateEMA(candles, 50),
    sma20: calculateSMA(candles, 20),
    sma50: calculateSMA(candles, 50),
    vwap: calculateVWAP(candles),
  }
}
