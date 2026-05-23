import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, BarChart2, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { sparklinePath } from '@/lib/utils'
import { mockIndices, mockGainers, mockLosers, mockSectors } from '@/data/mockData'

function IndexCard({ idx }: { idx: typeof mockIndices[0] }) {
  const pathD = sparklinePath(idx.sparkline, 80, 28)
  return (
    <motion.div
      className="flex-1 min-w-0 rounded-xl border border-white/[0.06] bg-zinc-900/30 p-3 cursor-pointer hover:border-white/[0.12] transition-all duration-150"
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="text-[9px] text-zinc-500 font-medium tracking-wider uppercase">{idx.shortName}</div>
          <div className="num text-base font-black text-zinc-100">
            {idx.value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
        </div>
        <svg width="80" height="28" viewBox="0 0 80 28">
          <path
            d={pathD}
            fill="none"
            stroke={idx.trend === 'up' ? '#10b981' : '#ef4444'}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className={`flex items-center gap-1 text-[10px] font-semibold ${idx.trend === 'up' ? 'text-emerald-500' : 'text-red-500'}`}>
        {idx.trend === 'up' ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
        <span>{idx.trend === 'up' ? '+' : ''}{idx.change.toFixed(2)}</span>
        <span>({idx.trend === 'up' ? '+' : ''}{idx.changePercent.toFixed(2)}%)</span>
      </div>
      <div className="flex justify-between mt-1.5 text-[9px] text-zinc-650">
        <span>H: {idx.high.toLocaleString('en-IN')}</span>
        <span>L: {idx.low.toLocaleString('en-IN')}</span>
      </div>
    </motion.div>
  )
}

function MoverRow({ mover, type }: { mover: typeof mockGainers[0]; type: 'gain' | 'loss' }) {
  const isGain = type === 'gain'
  return (
    <div
      className="flex items-center gap-3 py-2 border-b border-white/[0.04] last:border-0 cursor-pointer"
    >
      <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-[9px] font-bold text-zinc-400 flex-shrink-0">
        {mover.symbol.slice(0, 2)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs font-semibold text-zinc-300 truncate">{mover.symbol}</div>
        <div className="text-[9px] text-zinc-500 truncate">{mover.sector}</div>
      </div>
      <div className="text-right flex-shrink-0">
        <div className="num text-xs font-bold text-zinc-150">
          ₹{mover.price.toLocaleString('en-IN', { maximumFractionDigits: 1 })}
        </div>
        <div className={`text-[10px] font-bold num ${isGain ? 'text-emerald-500' : 'text-red-500'}`}>
          {isGain ? '+' : ''}{mover.changePercent.toFixed(2)}%
        </div>
      </div>
    </div>
  )
}

export default function MarketOverview() {
  return (
    <div className="space-y-5">
      {/* Section header */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center">
          <BarChart2 size={14} className="text-zinc-400" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-zinc-100">Market Overview</h2>
          <p className="text-[10px] text-zinc-500">NSE · BSE · Live</p>
        </div>
      </div>

      {/* Indices row */}
      <div className="flex gap-3 overflow-x-auto pb-1">
        {mockIndices.map((idx) => (
          <IndexCard key={idx.shortName} idx={idx} />
        ))}
      </div>

      {/* Gainers / Losers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top gainers */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-xs font-bold text-zinc-300">
              <ArrowUpRight size={12} className="text-emerald-500" />
              <span>Top Gainers</span>
              <Badge variant="bullish" className="ml-auto text-[9px]">NSE</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              {mockGainers.map((g) => (
                <MoverRow key={g.symbol} mover={g} type="gain" />
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top losers */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-xs font-bold text-zinc-300">
              <ArrowDownRight size={12} className="text-red-500" />
              <span>Top Losers</span>
              <Badge variant="bearish" className="ml-auto text-[9px]">NSE</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              {mockLosers.map((l) => (
                <MoverRow key={l.symbol} mover={l} type="loss" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sector performance */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-xs font-bold text-zinc-300">
            <BarChart2 size={12} className="text-zinc-500" />
            Sector Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2.5">
            {mockSectors.map((sector) => {
              const isPos = sector.changePercent >= 0
              const pct = Math.abs(sector.changePercent)
              return (
                <div key={sector.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] text-zinc-400 font-medium">{sector.name}</span>
                    <span className={`num text-[10px] font-bold ${isPos ? 'text-emerald-500' : 'text-red-500'}`}>
                      {isPos ? '+' : ''}{sector.changePercent.toFixed(2)}%
                    </span>
                  </div>
                  <div className="h-1 rounded-full bg-zinc-800 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{
                        backgroundColor: isPos ? '#10b981' : '#ef4444',
                        marginLeft: isPos ? '50%' : `calc(50% - ${(pct / 10) * 50}%)`,
                        width: `${(pct / 10) * 50}%`,
                      }}
                      initial={{ width: 0 }}
                      animate={{ width: `${(pct / 10) * 50}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
