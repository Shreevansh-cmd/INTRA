export type SignalAction = 'BUY' | 'SELL' | 'HOLD'
export type Timeframe = '1m' | '5m' | '15m' | '30m' | '1h' | 'D'
export type SentimentType = 'BULLISH' | 'BEARISH' | 'NEUTRAL' | 'CAUTIOUS'

export interface Signal {
  id: string
  symbol: string
  name: string
  sector: string
  action: SignalAction
  confidence: number
  entryPrice: number
  stopLoss: number
  targetPrice: number
  currentPrice: number
  change: number
  changePercent: number
  aiSummary: string
  timeframe: string
  chartData: number[]
  riskReward: string
  volume: string
  timestamp: string
}

export interface MarketIndex {
  name: string
  shortName: string
  value: number
  change: number
  changePercent: number
  high: number
  low: number
  trend: 'up' | 'down'
  sparkline: number[]
}

export interface StockMover {
  symbol: string
  name: string
  price: number
  change: number
  changePercent: number
  volume: string
  sector: string
}

export interface HeatmapCell {
  symbol: string
  sector: string
  changePercent: number
  marketCap: string
}

export interface SectorPerformance {
  name: string
  changePercent: number
  volume: string
}

export interface AIInsight {
  id: string
  type: 'analysis' | 'alert' | 'opportunity' | 'news'
  title: string
  content: string
  sentiment: SentimentType
  confidence: number
  timestamp: string
  tags: string[]
}

export interface PortfolioStat {
  label: string
  value: string
  change?: string
  positive?: boolean
  icon?: string
}

export interface NavItem {
  id: string
  label: string
  icon: string
  badge?: string | number
  href?: string
}

export interface Candle {
  open: number
  high: number
  low: number
  close: number
  volume: number
  timestamp: string
}
