import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus, Brain, Clock, AlertCircle, ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { sparklinePath } from '@/lib/utils'
import type { Signal } from '@/types'

interface SignalCardProps {
  signal: Signal
  index: number
}

const actionConfig = {
  BUY: {
    badge: 'buy' as const,
    icon: TrendingUp,
    color: '#10b981',
    border: 'rgba(16,185,129,0.2)',
    bg: 'rgba(16,185,129,0.08)',
    label: '▲ BUY',
  },
  SELL: {
    badge: 'sell' as const,
    icon: TrendingDown,
    color: '#ef4444',
    border: 'rgba(239,68,68,0.2)',
    bg: 'rgba(239,68,68,0.08)',
    label: '▼ SELL',
  },
  HOLD: {
    badge: 'hold' as const,
    icon: Minus,
    color: '#f59e0b',
    border: 'rgba(245,158,11,0.2)',
    bg: 'rgba(245,158,11,0.08)',
    label: '◆ HOLD',
  },
}

export default function SignalCard({ signal, index }: SignalCardProps) {
  const cfg = actionConfig[signal.action]
  const ActionIcon = cfg.icon
  const pathD = sparklinePath(signal.chartData, 120, 40)
  const isPositive = signal.change >= 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04, ease: [0.2, 0.8, 0.2, 1] }}
      className="group relative rounded-xl border border-white/[0.06] bg-zinc-900/30 hover:border-white/[0.12] transition-all duration-150 cursor-pointer overflow-hidden"
    >
      <div className="relative p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs"
              style={{
                background: cfg.bg,
                border: `1px solid ${cfg.border}`,
                color: cfg.color,
              }}
            >
              {signal.symbol.slice(0, 2)}
            </div>
            <div>
              <div className="text-sm font-bold text-zinc-100 tracking-wide">{signal.symbol}</div>
              <div className="text-[10px] text-zinc-500 truncate max-w-[100px]">{signal.sector}</div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <Badge variant={cfg.badge} className="text-[9px] font-black tracking-widest px-2 py-0.5">
              {cfg.label}
            </Badge>
            <div className="flex items-center gap-1 text-[9px] text-zinc-500">
              <Clock size={8} />
              {signal.timestamp}
            </div>
          </div>
        </div>

        {/* Price row */}
        <div className="flex items-baseline justify-between mb-3.5">
          <div>
            <div className="num text-lg font-black text-zinc-100">
              ₹{signal.currentPrice.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </div>
            <div className={`text-[10px] font-semibold num ${isPositive ? 'text-emerald-500' : 'text-red-500'}`}>
              {isPositive ? '+' : ''}{signal.change.toFixed(2)} ({isPositive ? '+' : ''}{signal.changePercent.toFixed(2)}%)
            </div>
          </div>

          {/* Mini sparkline */}
          <div className="flex-shrink-0 opacity-85 group-hover:opacity-100 transition-opacity">
            <svg width="120" height="40" viewBox="0 0 120 40" className="overflow-visible">
              <path
                d={pathD}
                fill="none"
                stroke={cfg.color}
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Trade levels */}
        <div className="grid grid-cols-3 gap-2 mb-3.5">
          <div className="border border-white/[0.03] bg-zinc-900/40 rounded-lg p-2 text-center">
            <div className="text-[8px] text-zinc-500 font-medium mb-0.5 uppercase tracking-wider">ENTRY</div>
            <div className="num text-[10px] font-bold text-zinc-300">
              ₹{signal.entryPrice.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="border border-white/[0.03] bg-zinc-900/40 rounded-lg p-2 text-center">
            <div className="text-[8px] text-zinc-500 font-medium mb-0.5 uppercase tracking-wider">STOP LOSS</div>
            <div className="num text-[10px] font-bold text-red-500/90">
              ₹{signal.stopLoss.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="border border-white/[0.03] bg-zinc-900/40 rounded-lg p-2 text-center">
            <div className="text-[8px] text-zinc-500 font-medium mb-0.5 uppercase tracking-wider">TARGET</div>
            <div className="num text-[10px] font-bold text-emerald-500/90">
              ₹{signal.targetPrice.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Confidence bar */}
        <div className="mb-3.5">
          <div className="flex justify-between items-center mb-1">
            <div className="flex items-center gap-1.5">
              <Brain size={10} className="text-zinc-500" />
              <span className="text-[9px] text-zinc-500 font-medium">Confidence</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="num text-[10px] font-bold text-zinc-300">
                {signal.confidence}%
              </span>
              <span className="text-[9px] text-zinc-600">R:R {signal.riskReward}</span>
            </div>
          </div>
          <div className="h-1 rounded-full bg-zinc-800 overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: cfg.color }}
              initial={{ width: 0 }}
              animate={{ width: `${signal.confidence}%` }}
              transition={{ duration: 0.8, delay: index * 0.04 + 0.2 }}
            />
          </div>
        </div>

        {/* AI summary */}
        <div className="border border-white/[0.03] bg-zinc-900/20 rounded-lg p-2.5 mb-3.5">
          <div className="flex items-start gap-1.5">
            <AlertCircle size={10} className="text-zinc-500 mt-0.5 flex-shrink-0" />
            <p className="text-[10px] text-zinc-400 leading-relaxed line-clamp-2">
              {signal.aiSummary}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-[9px] text-zinc-600">
              <span className="text-zinc-400 font-medium">{signal.timeframe}</span> timeframe
            </div>
            <div className="text-[9px] text-zinc-600">
              Vol: <span className="text-zinc-400">{signal.volume}</span>
            </div>
          </div>
          <motion.div
            whileHover={{ x: 2 }}
            className="flex items-center gap-1 text-[10px] font-semibold text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            View Details <ChevronRight size={10} />
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}
