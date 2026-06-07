import React from 'react'
import { motion } from 'framer-motion'
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Target,
  Shield,
  Brain,
  ArrowUpRight,
  Zap,
  BarChart3,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatPercent } from '@/lib/utils'

const stats = [
  {
    id: 'balance',
    label: 'Portfolio Balance',
    value: '₹14,82,340',
    change: '+₹1,24,280',
    changePercent: '+9.14%',
    positive: true,
    icon: DollarSign,
  },
  {
    id: 'pnl',
    label: "Today's P&L",
    value: '+₹28,450',
    change: '+2.44% today',
    changePercent: '',
    positive: true,
    icon: TrendingUp,
  },
  {
    id: 'winrate',
    label: 'Win Rate',
    value: '73.8%',
    change: '+2.1% this week',
    changePercent: '',
    positive: true,
    icon: Target,
  },
  {
    id: 'signals',
    label: 'Active Signals',
    value: '6',
    change: '4 BUY · 2 SELL',
    changePercent: '',
    positive: true,
    icon: Zap,
  },
]

const sentimentData = {
  overall: 'BULLISH' as const,
  score: 68,
  bull: 58,
  neutral: 24,
  bear: 18,
}

export default function HeroSection() {
  const currentTime = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
  const currentDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="space-y-4">
      {/* Welcome banner */}
      <div className="relative rounded-xl overflow-hidden border border-white/[0.06] bg-zinc-900/40 p-6">
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-semibold text-emerald-400 uppercase tracking-wider">
                AI Active
              </span>
              <span className="text-zinc-500 text-xs num">{currentTime}</span>
            </div>
            <h1 className="text-xl font-bold text-zinc-100 mb-1">
              Good afternoon, Shreevansh
            </h1>
            <p className="text-zinc-500 text-xs">
              {currentDate} · Markets are performing{' '}
              <span className="text-emerald-500 font-medium">above expectations</span> today
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* AI Summary pill */}
            <div className="hidden lg:flex flex-col px-4 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900/50">
              <div className="flex items-center gap-1.5 mb-1.5">
                <Brain size={12} className="text-zinc-400" />
                <span className="text-[9px] font-semibold text-zinc-400 tracking-wider uppercase">AI Sentiment</span>
              </div>
              <div className="text-base font-bold text-emerald-500">Bullish</div>
              <div className="text-[9px] text-zinc-500">Confidence: 68%</div>
            </div>

            {/* Signals summary pill */}
            <div className="hidden lg:flex flex-col px-4 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900/50">
              <div className="flex items-center gap-1.5 mb-1.5">
                <Zap size={12} className="text-zinc-400" />
                <span className="text-[9px] font-semibold text-zinc-400 tracking-wider uppercase">Active Signals</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <span className="text-emerald-500">4 Buy</span>
                <span className="text-zinc-600">·</span>
                <span className="text-red-500">2 Sell</span>
              </div>
              <div className="text-[9px] text-zinc-500">Updated Realtime</div>
            </div>
          </div>
        </div>

        {/* Market sentiment bar */}
        <div className="relative mt-5">
          <div className="flex justify-between text-[9px] text-zinc-500 mb-1.5">
            <span className="font-medium">Market Sentiment</span>
            <span className="font-mono">Bull {sentimentData.bull}% · Neutral {sentimentData.neutral}% · Bear {sentimentData.bear}%</span>
          </div>
          <div className="h-1 rounded-full bg-zinc-800 overflow-hidden flex">
            <div
              className="h-full bg-emerald-500 rounded-l-full"
              style={{ width: `${sentimentData.bull}%` }}
            />
            <div
              className="h-full bg-zinc-600"
              style={{ width: `${sentimentData.neutral}%` }}
            />
            <div
              className="h-full bg-red-500 rounded-r-full"
              style={{ width: `${sentimentData.bear}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.id}>
              <Card className="relative overflow-hidden border border-white/[0.06] bg-zinc-900/30 hover:border-white/[0.12] transition-all duration-150 cursor-pointer rounded-xl">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center bg-zinc-900 border border-zinc-800"
                    >
                      <Icon
                        size={14}
                        className="text-zinc-400"
                      />
                    </div>
                    <ArrowUpRight size={12} className="text-zinc-600 hover:text-zinc-400 transition-colors" />
                  </div>
                  <div className="num text-lg font-bold text-zinc-100 mb-0.5">{stat.value}</div>
                  <div className="text-[10px] text-zinc-500 mb-1">{stat.label}</div>
                  <div className={`text-[9px] font-medium ${stat.positive ? 'text-emerald-500' : 'text-red-500'}`}>
                    {stat.change}
                  </div>
                </CardContent>
              </Card>
            </div>
          )
        })}
      </div>
    </div>
  )
}
