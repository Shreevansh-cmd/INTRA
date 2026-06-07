import { Candle } from '@/types'
import { IChartApi, ISeriesApi } from 'lightweight-charts'

// ─── Indicator Base Types ─────────────────────────────────────────────────────

export interface IndicatorData {
  timestamp: number
  value: number
  [key: string]: any
}

export interface IndicatorConfig {
  visible: boolean
  color?: string
  lineWidth?: number
  crossoverAlerts?: boolean
}

export interface IndicatorOverlay {
  name: string
  type:
    | 'RSI'
    | 'EMA'
    | 'SMA'
    | 'MACD'
    | 'BOLLINGER_BANDS'
    | 'VWAP'
    | 'VOLUME'
  config: IndicatorConfig
  data?: IndicatorData[]
  series?: ISeriesApi<any> | null
}

// ─── Indicator Calculator Interface ────────────────────────────────────────────

export interface IndicatorCalculator {
  calculate(candles: Candle[], params?: Record<string, number>): IndicatorData[]
  validate(params?: Record<string, number>): boolean
  getDefaultParams(): Record<string, number>
}

// ─── Factory for Creating Indicators ──────────────────────────────────────────

export class IndicatorFactory {
  static createIndicator(type: string): IndicatorCalculator | null {
    switch (type) {
      case 'RSI':
        return new RSIIndicator()
      case 'EMA':
        return new EMAIndicator()
      case 'SMA':
        return new SMAIndicator()
      case 'MACD':
        return new MACDIndicator()
      case 'BOLLINGER_BANDS':
        return new BollingerBandsIndicator()
      default:
        return null
    }
  }
}

// ─── RSI Indicator (Relative Strength Index) ──────────────────────────────────

export class RSIIndicator implements IndicatorCalculator {
  calculate(candles: Candle[], params?: Record<string, number>): IndicatorData[] {
    const period = params?.period || 14
    if (candles.length < period) return []

    const result: IndicatorData[] = []

    for (let i = period; i < candles.length; i++) {
      const gains = []
      const losses = []

      for (let j = i - period + 1; j <= i; j++) {
        const change = candles[j].close - candles[j - 1].close
        if (change > 0) {
          gains.push(change)
          losses.push(0)
        } else {
          gains.push(0)
          losses.push(Math.abs(change))
        }
      }

      const avgGain = gains.reduce((a, b) => a + b) / period
      const avgLoss = losses.reduce((a, b) => a + b) / period

      const rs = avgLoss === 0 ? 100 : avgGain / avgLoss
      const rsi = 100 - 100 / (1 + rs)

      result.push({
        timestamp: candles[i].timestamp,
        value: rsi,
      })
    }

    return result
  }

  validate(params?: Record<string, number>): boolean {
    if (!params) return true
    const period = params.period || 14
    return period >= 2 && period <= 50
  }

  getDefaultParams(): Record<string, number> {
    return { period: 14 }
  }
}

// ─── EMA Indicator (Exponential Moving Average) ────────────────────────────────

export class EMAIndicator implements IndicatorCalculator {
  calculate(candles: Candle[], params?: Record<string, number>): IndicatorData[] {
    const period = params?.period || 12
    if (candles.length < period) return []

    const result: IndicatorData[] = []
    const multiplier = 2 / (period + 1)

    // Calculate SMA for first value
    let sum = 0
    for (let i = 0; i < period; i++) {
      sum += candles[i].close
    }
    let ema = sum / period

    result.push({
      timestamp: candles[period - 1].timestamp,
      value: ema,
    })

    // Calculate EMA for remaining values
    for (let i = period; i < candles.length; i++) {
      ema = candles[i].close * multiplier + ema * (1 - multiplier)
      result.push({
        timestamp: candles[i].timestamp,
        value: ema,
      })
    }

    return result
  }

  validate(params?: Record<string, number>): boolean {
    if (!params) return true
    const period = params.period || 12
    return period >= 2 && period <= 200
  }

  getDefaultParams(): Record<string, number> {
    return { period: 12 }
  }
}

// ─── SMA Indicator (Simple Moving Average) ────────────────────────────────────

export class SMAIndicator implements IndicatorCalculator {
  calculate(candles: Candle[], params?: Record<string, number>): IndicatorData[] {
    const period = params?.period || 20
    if (candles.length < period) return []

    const result: IndicatorData[] = []

    for (let i = period - 1; i < candles.length; i++) {
      let sum = 0
      for (let j = i - period + 1; j <= i; j++) {
        sum += candles[j].close
      }
      result.push({
        timestamp: candles[i].timestamp,
        value: sum / period,
      })
    }

    return result
  }

  validate(params?: Record<string, number>): boolean {
    if (!params) return true
    const period = params.period || 20
    return period >= 2 && period <= 200
  }

  getDefaultParams(): Record<string, number> {
    return { period: 20 }
  }
}

// ─── MACD Indicator (Moving Average Convergence Divergence) ────────────────────

export class MACDIndicator implements IndicatorCalculator {
  calculate(candles: Candle[], params?: Record<string, number>): IndicatorData[] {
    const fastPeriod = params?.fastPeriod || 12
    const slowPeriod = params?.slowPeriod || 26
    const signalPeriod = params?.signalPeriod || 9

    if (candles.length < slowPeriod) return []

    // Placeholder implementation
    // Full MACD calculation requires EMA calculation
    return []
  }

  validate(params?: Record<string, number>): boolean {
    if (!params) return true
    const { fastPeriod = 12, slowPeriod = 26, signalPeriod = 9 } = params
    return (
      fastPeriod > 0 &&
      slowPeriod > fastPeriod &&
      signalPeriod > 0
    )
  }

  getDefaultParams(): Record<string, number> {
    return { fastPeriod: 12, slowPeriod: 26, signalPeriod: 9 }
  }
}

// ─── Bollinger Bands Indicator ────────────────────────────────────────────────

export class BollingerBandsIndicator implements IndicatorCalculator {
  calculate(candles: Candle[], params?: Record<string, number>): IndicatorData[] {
    const period = params?.period || 20
    const stdDevMultiplier = params?.stdDevMultiplier || 2

    if (candles.length < period) return []

    const result: IndicatorData[] = []

    for (let i = period - 1; i < candles.length; i++) {
      let sum = 0
      for (let j = i - period + 1; j <= i; j++) {
        sum += candles[j].close
      }
      const sma = sum / period

      let sumSquareDiff = 0
      for (let j = i - period + 1; j <= i; j++) {
        const diff = candles[j].close - sma
        sumSquareDiff += diff * diff
      }
      const stdDev = Math.sqrt(sumSquareDiff / period)

      result.push({
        timestamp: candles[i].timestamp,
        sma,
        upperBand: sma + stdDev * stdDevMultiplier,
        lowerBand: sma - stdDev * stdDevMultiplier,
        value: sma,
      })
    }

    return result
  }

  validate(params?: Record<string, number>): boolean {
    if (!params) return true
    const period = params.period || 20
    const stdDevMultiplier = params.stdDevMultiplier || 2
    return period >= 2 && period <= 200 && stdDevMultiplier > 0
  }

  getDefaultParams(): Record<string, number> {
    return { period: 20, stdDevMultiplier: 2 }
  }
}

// ─── Indicator Manager (orchestrates multiple indicators) ─────────────────────

export class IndicatorManager {
  private indicators: Map<string, IndicatorOverlay> = new Map()
  private chart: IChartApi | null = null

  constructor(chart?: IChartApi) {
    this.chart = chart || null
  }

  addIndicator(id: string, overlay: IndicatorOverlay): void {
    this.indicators.set(id, overlay)
  }

  removeIndicator(id: string): void {
    this.indicators.delete(id)
  }

  getIndicator(id: string): IndicatorOverlay | undefined {
    return this.indicators.get(id)
  }

  getAllIndicators(): IndicatorOverlay[] {
    return Array.from(this.indicators.values())
  }

  toggleIndicator(id: string): void {
    const indicator = this.indicators.get(id)
    if (indicator) {
      indicator.config.visible = !indicator.config.visible
    }
  }

  setChart(chart: IChartApi): void {
    this.chart = chart
  }

  clear(): void {
    this.indicators.clear()
  }
}
