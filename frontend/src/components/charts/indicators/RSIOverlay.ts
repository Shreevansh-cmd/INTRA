import { IChartApi, ISeriesApi } from 'lightweight-charts'
import { Candle } from '@/types'
import { RSIIndicator, IndicatorData } from './types'

/**
 * RSI Overlay Scaffold
 * 
 * Future implementation will:
 * - Create RSI series on separate pane
 * - Handle dynamic updates from candle data
 * - Manage overbought/oversold zones (30/70)
 * - Support configurable period
 * - Emit crossover alerts
 */
export class RSIOverlay {
  private chart: IChartApi
  private series: ISeriesApi<'Line'> | null = null
  private calculator = new RSIIndicator()
  private isVisible = false
  private period = 14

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
    // Future: Render RSI line on chart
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
