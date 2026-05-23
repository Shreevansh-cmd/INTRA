import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart2, ChevronDown } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { mockCandleData } from '@/data/mockData'
import type { Candle } from '@/types'

const timeframes = ['1m', '5m', '15m', '30m', '1h', 'D'] as const
const indicators = ['RSI', 'MACD', 'BB', 'EMA', 'VWAP', 'SMA']

function CandlestickChart({ candles }: { candles: Candle[] }) {
  const width = 900
  const height = 300
  const padding = { top: 20, right: 60, bottom: 30, left: 10 }
  const chartW = width - padding.left - padding.right
  const chartH = height - padding.top - padding.bottom

  const highs = candles.map(c => c.high)
  const lows = candles.map(c => c.low)
  const minPrice = Math.min(...lows) * 0.9995
  const maxPrice = Math.max(...highs) * 1.0005
  const priceRange = maxPrice - minPrice

  const toY = (price: number) =>
    padding.top + chartH - ((price - minPrice) / priceRange) * chartH

  const candleW = Math.max(3, (chartW / candles.length) * 0.6)
  const step = chartW / candles.length

  // Volume chart
  const maxVol = Math.max(...candles.map(c => c.volume))
  const volH = 50
  const volTop = height - padding.bottom - volH - 10

  // Price levels for axis
  const levels = 5
  const priceStep = priceRange / levels

  // Volume indicator bars at bottom
  const volumeData = candles.map((c, i) => ({
    x: padding.left + i * step + step / 2,
    height: ((c.volume / maxVol) * volH),
    bull: c.close >= c.open,
  }))

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        style={{ minWidth: '600px' }}
      >
        {/* Background grid */}
        <defs>
          <pattern id="chartGrid" width={step} height={chartH / levels} patternUnits="userSpaceOnUse">
            <path d={`M ${step} 0 L 0 0 0 ${chartH / levels}`} fill="none" stroke="rgba(255, 255, 255, 0.02)" strokeWidth="0.5" />
          </pattern>
        </defs>

        <rect x={padding.left} y={padding.top} width={chartW} height={chartH} fill="url(#chartGrid)" />

        {/* Price axis lines and labels */}
        {Array.from({ length: levels + 1 }).map((_, i) => {
          const price = minPrice + (i / levels) * priceRange
          const y = toY(price)
          return (
            <g key={i}>
              <line
                x1={padding.left}
                y1={y}
                x2={padding.left + chartW}
                y2={y}
                stroke="rgba(255, 255, 255, 0.03)"
                strokeWidth="1"
                strokeDasharray="4,4"
              />
              <text
                x={padding.left + chartW + 4}
                y={y + 4}
                fontSize="8"
                fill="#71717a"
                fontFamily="JetBrains Mono, monospace"
              >
                {price.toFixed(0)}
              </text>
            </g>
          )
        })}

        {/* Candlesticks */}
        {candles.map((c, i) => {
          const x = padding.left + i * step + step / 2
          const openY = toY(c.open)
          const closeY = toY(c.close)
          const highY = toY(c.high)
          const lowY = toY(c.low)
          const isBull = c.close >= c.open
          const color = isBull ? '#10b981' : '#ef4444'
          const bodyTop = Math.min(openY, closeY)
          const bodyH = Math.max(1, Math.abs(openY - closeY))

          return (
            <g key={i}>
              {/* Wick */}
              <line
                x1={x}
                y1={highY}
                x2={x}
                y2={lowY}
                stroke={color}
                strokeWidth="1"
                opacity="0.8"
              />
              {/* Body */}
              <motion.rect
                x={x - candleW / 2}
                y={bodyTop}
                width={candleW}
                height={bodyH}
                fill={isBull ? color : color}
                fillOpacity={isBull ? 0.9 : 0.85}
                rx="0.5"
                initial={{ scaleY: 0, originY: 1 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.3, delay: i * 0.008 }}
              />
            </g>
          )
        })}

        {/* Current price line */}
        {(() => {
          const lastCandle = candles[candles.length - 1]
          const y = toY(lastCandle.close)
          const isBull = lastCandle.close >= lastCandle.open
          return (
            <g>
              <line
                x1={padding.left}
                y1={y}
                x2={padding.left + chartW}
                y2={y}
                stroke={isBull ? '#10b981' : '#ef4444'}
                strokeWidth="0.5"
                strokeDasharray="3,3"
                opacity="0.6"
              />
              <rect
                x={padding.left + chartW + 2}
                y={y - 7}
                width={54}
                height={14}
                rx="3"
                fill={isBull ? '#10b981' : '#ef4444'}
                fillOpacity="0.2"
                stroke={isBull ? '#10b981' : '#ef4444'}
                strokeWidth="0.5"
              />
              <text
                x={padding.left + chartW + 29}
                y={y + 4}
                fontSize="7"
                fill={isBull ? '#10b981' : '#ef4444'}
                textAnchor="middle"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="bold"
              >
                {lastCandle.close.toFixed(2)}
              </text>
            </g>
          )
        })()}

        {/* Volume bars */}
        {volumeData.map((v, i) => (
          <rect
            key={i}
            x={v.x - (candleW / 2)}
            y={volTop + volH - v.height}
            width={candleW}
            height={v.height}
            fill={v.bull ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}
            rx="0.5"
          />
        ))}

        {/* Time labels */}
        {candles.filter((_, i) => i % 8 === 0).map((c, i) => {
          const origIdx = i * 8
          const x = padding.left + origIdx * step + step / 2
          return (
            <text
              key={i}
              x={x}
              y={height - 5}
              fontSize="7"
              fill="#71717a"
              textAnchor="middle"
              fontFamily="JetBrains Mono, monospace"
            >
              {c.timestamp}
            </text>
          )
        })}
      </svg>
    </div>
  )
}

export default function ChartSection() {
  const [activeTimeframe, setActiveTimeframe] = useState<string>('15m')
  const [activeIndicators, setActiveIndicators] = useState<string[]>(['RSI', 'MACD', 'VWAP'])

  const toggleIndicator = (ind: string) => {
    setActiveIndicators(prev =>
      prev.includes(ind) ? prev.filter(i => i !== ind) : [...prev, ind]
    )
  }

  const lastCandle = mockCandleData[mockCandleData.length - 1]
  const prevCandle = mockCandleData[mockCandleData.length - 2]
  const priceChange = lastCandle.close - prevCandle.close
  const pctChange = (priceChange / prevCandle.close) * 100
  const isPositive = priceChange >= 0

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-white/[0.04] pb-0">
        <div className="flex items-center justify-between">
          {/* Symbol info */}
          <div className="flex items-center gap-4 py-1">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-black text-white">NIFTY 50</span>
                <span className="text-[9px] text-zinc-500 font-medium uppercase tracking-wider">NSE</span>
              </div>
              <div className="flex items-center gap-3">
                <span className={`num text-xl font-black ${isPositive ? 'text-emerald-500' : 'text-red-500'}`}>
                  {lastCandle.close.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </span>
                <span className={`num text-xs font-bold ${isPositive ? 'text-emerald-500' : 'text-red-500'}`}>
                  {isPositive ? '+' : ''}{priceChange.toFixed(2)} ({isPositive ? '+' : ''}{pctChange.toFixed(2)}%)
                </span>
              </div>
            </div>

            {/* OHLCV */}
            <div className="hidden lg:flex items-center gap-4 text-[9px] pl-4 border-l border-white/[0.06]">
              {[
                { label: 'O', value: lastCandle.open },
                { label: 'H', value: Math.max(...mockCandleData.map(c => c.high)) },
                { label: 'L', value: Math.min(...mockCandleData.map(c => c.low)) },
                { label: 'C', value: lastCandle.close },
              ].map(({ label, value }) => (
                <div key={label}>
                  <span className="text-zinc-500 font-semibold">{label}: </span>
                  <span className="num text-zinc-400 font-medium">{value.toFixed(2)}</span>
                </div>
              ))}
              <div>
                <span className="text-zinc-500 font-semibold">VOL: </span>
                <span className="num text-zinc-400 font-medium">
                  {(lastCandle.volume / 1000).toFixed(1)}K
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <BarChart2 size={14} className="text-zinc-400" />
            <span className="text-[9px] text-zinc-500 font-medium uppercase tracking-wider hidden sm:block">INTRADAY CHART</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3 pt-3 pb-2 flex-wrap">
          {/* Timeframes */}
          <div className="flex items-center gap-1">
            {timeframes.map((tf) => (
              <button
                key={tf}
                onClick={() => setActiveTimeframe(tf)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wide transition-all duration-200 ${
                  activeTimeframe === tf
                    ? 'bg-zinc-800 text-zinc-100 border border-zinc-700'
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/40 border border-transparent'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-white/[0.06]" />

          {/* Indicators */}
          <div className="flex items-center gap-1 flex-wrap">
            {indicators.map((ind) => (
              <button
                key={ind}
                onClick={() => toggleIndicator(ind)}
                className={`px-2 py-0.5 rounded text-[9px] font-bold tracking-wide transition-all duration-200 ${
                  activeIndicators.includes(ind)
                    ? 'bg-blue-950/40 text-blue-400 border border-blue-900/50'
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/40 border border-transparent'
                }`}
              >
                {ind}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0 pt-2">
        <CandlestickChart candles={mockCandleData} />

        {/* Indicator panel */}
        {activeIndicators.length > 0 && (
          <div className="border-t border-white/[0.04] p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {activeIndicators.includes('RSI') && (
              <div className="border border-white/[0.03] bg-zinc-900/50 rounded-lg p-2.5">
                <div className="text-[8px] text-zinc-500 font-medium uppercase tracking-wider mb-1">RSI (14)</div>
                <div className="num text-sm font-bold text-zinc-100">58.4</div>
                <div className="text-[8px] text-zinc-400">Neutral</div>
              </div>
            )}
            {activeIndicators.includes('MACD') && (
              <div className="border border-white/[0.03] bg-zinc-900/50 rounded-lg p-2.5">
                <div className="text-[8px] text-zinc-500 font-medium uppercase tracking-wider mb-1">MACD</div>
                <div className="num text-sm font-bold text-emerald-500">+12.4</div>
                <div className="text-[8px] text-emerald-500/80">Bullish</div>
              </div>
            )}
            {activeIndicators.includes('BB') && (
              <div className="border border-white/[0.03] bg-zinc-900/50 rounded-lg p-2.5">
                <div className="text-[8px] text-zinc-500 font-medium uppercase tracking-wider mb-1">Bollinger</div>
                <div className="num text-sm font-bold text-zinc-100">Mid</div>
                <div className="text-[8px] text-zinc-400">Within bands</div>
              </div>
            )}
            {activeIndicators.includes('EMA') && (
              <div className="border border-white/[0.03] bg-zinc-900/50 rounded-lg p-2.5">
                <div className="text-[8px] text-zinc-500 font-medium uppercase tracking-wider mb-1">EMA (20)</div>
                <div className="num text-sm font-bold text-zinc-100">22,341</div>
                <div className="text-[8px] text-emerald-500/80">Above EMA</div>
              </div>
            )}
            {activeIndicators.includes('VWAP') && (
              <div className="border border-white/[0.03] bg-zinc-900/50 rounded-lg p-2.5">
                <div className="text-[8px] text-zinc-500 font-medium uppercase tracking-wider mb-1">VWAP</div>
                <div className="num text-sm font-bold text-zinc-100">22,418</div>
                <div className="text-[8px] text-emerald-500/80">Above VWAP</div>
              </div>
            )}
            {activeIndicators.includes('SMA') && (
              <div className="border border-white/[0.03] bg-zinc-900/50 rounded-lg p-2.5">
                <div className="text-[8px] text-zinc-500 font-medium uppercase tracking-wider mb-1">SMA (50)</div>
                <div className="num text-sm font-bold text-zinc-100">22,190</div>
                <div className="text-[8px] text-emerald-500/80">Bullish</div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
