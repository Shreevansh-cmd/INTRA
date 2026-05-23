import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Zap, Filter, SlidersHorizontal } from 'lucide-react'
import SignalCard from './SignalCard'
import { Button } from '@/components/ui/button'
import { mockSignals } from '@/data/mockData'
import type { SignalAction } from '@/types'

const filters: { label: string; value: SignalAction | 'ALL' }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'BUY', value: 'BUY' },
  { label: 'SELL', value: 'SELL' },
  { label: 'HOLD', value: 'HOLD' },
]

export default function SignalCardsGrid() {
  const [activeFilter, setActiveFilter] = useState<SignalAction | 'ALL'>('ALL')

  const filtered = activeFilter === 'ALL'
    ? mockSignals
    : mockSignals.filter(s => s.action === activeFilter)

  return (
    <div>
      {/* Section header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center">
            <Zap size={14} className="text-zinc-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-zinc-100">AI Trading Signals</h2>
            <p className="text-[10px] text-zinc-500">
              {filtered.length} active · Updated live
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Filters */}
          <div className="hidden sm:flex items-center gap-1 p-0.5 rounded-lg bg-zinc-950 border border-zinc-800/80">
            {filters.map((f) => (
              <button
                key={f.value}
                onClick={() => setActiveFilter(f.value)}
                className={`px-3 py-1 rounded-[6px] text-[10px] font-bold tracking-wider transition-all duration-200 border ${
                  activeFilter === f.value
                    ? 'bg-zinc-800 text-zinc-100 border-zinc-700'
                    : 'text-zinc-500 hover:text-zinc-300 border-transparent'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <Button variant="ghost" size="icon-sm" className="text-zinc-500 hover:text-zinc-300">
            <SlidersHorizontal size={13} />
          </Button>
        </div>
      </div>

      {/* Cards grid */}
      <motion.div
        layout
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
      >
        {filtered.map((signal, i) => (
          <SignalCard key={signal.id} signal={signal} index={i} />
        ))}
      </motion.div>
    </div>
  )
}
