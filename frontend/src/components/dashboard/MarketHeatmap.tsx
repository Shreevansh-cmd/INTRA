import React from 'react'
import { motion } from 'framer-motion'
import { mockHeatmap } from '@/data/mockData'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { LayoutGrid } from 'lucide-react'

function getHeatColor(pct: number): { bg: string; text: string; border: string } {
  if (pct >= 4) return { bg: 'rgba(16,185,129,0.25)', text: '#10b981', border: 'rgba(16,185,129,0.4)' }
  if (pct >= 2) return { bg: 'rgba(16,185,129,0.18)', text: '#10b981', border: 'rgba(16,185,129,0.28)' }
  if (pct >= 0.5) return { bg: 'rgba(16,185,129,0.10)', text: '#10b981', border: 'rgba(16,185,129,0.18)' }
  if (pct >= 0) return { bg: 'rgba(16,185,129,0.05)', text: '#34d399', border: 'rgba(16,185,129,0.10)' }
  if (pct >= -0.5) return { bg: 'rgba(239,68,68,0.05)', text: '#f87171', border: 'rgba(239,68,68,0.10)' }
  if (pct >= -2) return { bg: 'rgba(239,68,68,0.10)', text: '#ef4444', border: 'rgba(239,68,68,0.18)' }
  if (pct >= -4) return { bg: 'rgba(239,68,68,0.18)', text: '#ef4444', border: 'rgba(239,68,68,0.28)' }
  return { bg: 'rgba(239,68,68,0.25)', text: '#ef4444', border: 'rgba(239,68,68,0.4)' }
}

export default function MarketHeatmap() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-xs font-bold text-zinc-300">
          <LayoutGrid size={12} className="text-zinc-500" />
          Market Heatmap
          <div className="ml-auto flex items-center gap-2 text-[9px] text-zinc-500">
            <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/15 text-emerald-500">Gainers</span>
            <span className="px-1.5 py-0.5 rounded bg-red-500/10 border border-red-500/15 text-red-500">Losers</span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-5 gap-1.5">
          {mockHeatmap.map((cell, i) => {
            const colors = getHeatColor(cell.changePercent)
            const isPos = cell.changePercent >= 0
            return (
              <motion.div
                key={cell.symbol}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.015, duration: 0.2 }}
                className="relative rounded-lg p-2.5 cursor-pointer transition-all duration-150 flex flex-col items-center justify-center text-center"
                style={{
                  background: colors.bg,
                  border: `1px solid ${colors.border}`,
                  minHeight: '60px',
                }}
              >
                <div className="text-[9px] font-bold text-zinc-300 mb-0.5">{cell.symbol}</div>
                <div className="num text-[10px] font-bold" style={{ color: colors.text }}>
                  {isPos ? '+' : ''}{cell.changePercent.toFixed(2)}%
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Color legend */}
        <div className="mt-3.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="h-1.5 w-8 rounded-sm bg-red-950/60 border border-red-900/30" />
            <div className="h-1.5 w-4 rounded-sm bg-zinc-900 border border-zinc-800" />
            <div className="h-1.5 w-8 rounded-sm bg-emerald-950/60 border border-emerald-900/30" />
          </div>
          <div className="text-[9px] text-zinc-600 font-mono">
            -5% · · · 0% · · · +5%
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
