import { IChartApi, ISeriesApi } from 'lightweight-charts'
import { Candle } from '@/types'
import { SMAIndicator, IndicatorData } from './types'

/**
 * SMA Overlay Scaffold
 * 
 * Future implementation will:
 * - Create SMA line overlay on main chart
 * - Support multiple SMAs
 * - Handle dynamic updates from candle data
 * - Support configurable periods
 * - Golden/Death cross detection
 */
export class SMAOverlay {
  private chart: IChartApi
  private series: ISeriesApi<'Line'> | null = null
  private calculator = new SMAIndicator()
  private isVisible = false
  private period = 20
  private color = '#3b82f6'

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
    // Future: Render SMA line on chart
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
