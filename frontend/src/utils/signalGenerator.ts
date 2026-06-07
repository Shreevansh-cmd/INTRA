import type { Candle } from '@/types'
import type { IndicatorValues } from '@/utils/indicators'
import { calculateAllIndicators } from '@/utils/indicators'

export type SignalType = 'BUY' | 'SELL' | 'HOLD'
export type SignalStrength = 'STRONG' | 'MODERATE' | 'WEAK'

export interface TradingSignal {
  symbol: string
  signal: SignalType
  strength: SignalStrength
  confidence: number // 0-100
  reasons: string[]
  indicators: {
    rsi: boolean
    macd: boolean
    movingAverages: boolean
    bollinger: boolean
    vwap: boolean
  }
  timestamp: number
  entryPrice?: number
  targetPrice?: number
  stopLoss?: number
}

export function generateSignal(
  candles: Candle[],
  symbol: string
): TradingSignal {
  if (candles.length < 26) {
    return {
      symbol,
      signal: 'HOLD',
      strength: 'WEAK',
      confidence: 0,
      reasons: ['Insufficient data'],
      indicators: {
        rsi: false,
        macd: false,
        movingAverages: false,
        bollinger: false,
        vwap: false,
      },
      timestamp: Date.now(),
    }
  }

  const indicators = calculateAllIndicators(candles)
  const lastCandle = candles[candles.length - 1]
  const reasons: string[] = []
  const indicatorSignals = {
    rsi: false,
    macd: false,
    movingAverages: false,
    bollinger: false,
    vwap: false,
  }

  let buyScore = 0
  let sellScore = 0

  // RSI Analysis
  if (indicators.rsi < 30) {
    buyScore += 2
    indicatorSignals.rsi = true
    reasons.push('RSI oversold')
  } else if (indicators.rsi > 70) {
    sellScore += 2
    indicatorSignals.rsi = true
    reasons.push('RSI overbought')
  }

  // MACD Analysis
  if (indicators.macd.histogram > 0 && indicators.macd.macdLine > indicators.macd.signalLine) {
    buyScore += 2
    indicatorSignals.macd = true
    reasons.push('MACD bullish crossover')
  } else if (indicators.macd.histogram < 0 && indicators.macd.macdLine < indicators.macd.signalLine) {
    sellScore += 2
    indicatorSignals.macd = true
    reasons.push('MACD bearish crossover')
  }

  // Moving Averages Analysis
  const ema20AboveEma50 = indicators.ema20 > indicators.ema50
  const priceAboveEma20 = lastCandle.close > indicators.ema20
  const priceAboveSma50 = lastCandle.close > indicators.sma50

  if (ema20AboveEma50 && priceAboveEma20 && priceAboveSma50) {
    buyScore += 2
    indicatorSignals.movingAverages = true
    reasons.push('Price above all moving averages')
  } else if (!ema20AboveEma50 && !priceAboveEma20 && !priceAboveSma50) {
    sellScore += 2
    indicatorSignals.movingAverages = true
    reasons.push('Price below all moving averages')
  }

  // Bollinger Bands Analysis
  if (lastCandle.close < indicators.bollinger.lower) {
    buyScore += 1
    indicatorSignals.bollinger = true
    reasons.push('Price touched lower Bollinger Band')
  } else if (lastCandle.close > indicators.bollinger.upper) {
    sellScore += 1
    indicatorSignals.bollinger = true
    reasons.push('Price touched upper Bollinger Band')
  }

  // VWAP Analysis
  if (lastCandle.close > indicators.vwap && lastCandle.volume > 0) {
    buyScore += 1
    indicatorSignals.vwap = true
    reasons.push('Price above VWAP')
  } else if (lastCandle.close < indicators.vwap && lastCandle.volume > 0) {
    sellScore += 1
    indicatorSignals.vwap = true
    reasons.push('Price below VWAP')
  }

  // Determine signal and confidence
  let signal: SignalType = 'HOLD'
  let confidence = 0
  let strength: SignalStrength = 'WEAK'

  const totalScore = buyScore + sellScore
  if (buyScore > sellScore) {
    signal = 'BUY'
    confidence = (buyScore / Math.max(totalScore, 1)) * 100
  } else if (sellScore > buyScore) {
    signal = 'SELL'
    confidence = (sellScore / Math.max(totalScore, 1)) * 100
  } else {
    confidence = 0
  }

  // Determine strength
  if (confidence >= 75) {
    strength = 'STRONG'
  } else if (confidence >= 50) {
    strength = 'MODERATE'
  } else {
    strength = 'WEAK'
  }

  // Calculate price targets
  let entryPrice = lastCandle.close
  let targetPrice = entryPrice
  let stopLoss = entryPrice

  if (signal === 'BUY') {
    const range = indicators.bollinger.upper - indicators.bollinger.lower
    targetPrice = entryPrice + range * 0.5
    stopLoss = entryPrice - range * 0.25
  } else if (signal === 'SELL') {
    const range = indicators.bollinger.upper - indicators.bollinger.lower
    targetPrice = entryPrice - range * 0.5
    stopLoss = entryPrice + range * 0.25
  }

  return {
    symbol,
    signal,
    strength,
    confidence: Math.round(confidence),
    reasons,
    indicators: indicatorSignals,
    timestamp: Date.now(),
    entryPrice,
    targetPrice,
    stopLoss,
  }
}
