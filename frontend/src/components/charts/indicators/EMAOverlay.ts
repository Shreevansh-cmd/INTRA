import { IChartApi, ISeriesApi } from 'lightweight-charts'
import { Candle } from '@/types'
import { EMAIndicator, IndicatorData } from './types'

/**
 * EMA Overlay Scaffold
 * 
 * Future implementation will:
 * - Create EMA line overlay on main chart
 * - Support multiple EMAs (fast/slow)
 * - Handle dynamic updates from candle data
 * - Support configurable periods
 * - Emit crossover alerts
 */
export class EMAOverlay {
  private chart: IChartApi
  private series: ISeriesApi<'Line'> | null = null
  private calculator = new EMAIndicator()
  private isVisible = false
  private period = 12
  private color = '#f59e0b'

  constructor(chart: IChartApi) {
    this.chart = chart
  }

  initialize(candles: Candle[]): void {
    if (this.series) return

    const data = this.calculator.calculate(candles, { period: this.period })
    this.renderData(data)
  }

  update(candles: Candle[]): void {
    if (!this.series) return

    const data = this.calculator.calculate(candles, { period: this.period })
    this.renderData(data)
  }

  private renderData(data: IndicatorData[]): void {
    // Future: Render EMA line on chart
  }

  setPeriod(period: number): void {
    this.period = period
  }

  setColor(color: string): void {
    this.color = color
  }

  show(): void {
    this.isVisible = true
    if (this.series) {
      // this.series.applyOptions({ visible: true })
    }
  }

  hide(): void {
    this.isVisible = false
    if (this.series) {
      // this.series.applyOptions({ visible: false })
    }
  }

  dispose(): void {
    if (this.series && this.chart) {
      // this.chart.removeSeries(this.series)
      this.series = null
    }
  }
}
