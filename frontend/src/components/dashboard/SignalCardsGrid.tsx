import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Zap, SlidersHorizontal, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useSignals } from '@/context/SignalsContext'
import type { SignalType } from '@/utils/signalGenerator'

const filters: { label: string; value: SignalType | 'ALL' }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'BUY', value: 'BUY' },
  { label: 'SELL', value: 'SELL' },
  { label: 'HOLD', value: 'HOLD' },
]

export default function SignalCardsGrid() {
  const { signals, loading, error } = useSignals()
  const [activeFilter, setActiveFilter] = React.useState<SignalType | 'ALL'>('ALL')

  // Convert signals Map to array and filter
  const signalsArray = useMemo(() => {
    return Array.from(signals.values())
      .sort((a, b) => b.confidence - a.confidence)
      .filter(s => activeFilter === 'ALL' || s.signal === activeFilter)
  }, [signals, activeFilter])

  // Count stats
  const stats = useMemo(() => {
    const all = Array.from(signals.values())
    return {
      total: all.length,
      buy: all.filter(s => s.signal === 'BUY').length,
      sell: all.filter(s => s.signal === 'SELL').length,
      hold: all.filter(s => s.signal === 'HOLD').length,
    }
  }, [signals])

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
              {loading ? 'Generating signals...' : `${signalsArray.length} signals`}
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

      {/* Error state */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-950/20 border border-red-900/30 rounded mb-4 text-red-400">
          <AlertCircle size={16} />
          <span className="text-xs">{error}</span>
        </div>
      )}

      {/* Cards grid */}
      {loading && signalsArray.length === 0 ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="inline-block w-8 h-8 rounded-full border-2 border-zinc-700 border-t-zinc-400 animate-spin mb-3" />
            <p className="text-sm text-zinc-400">Generating AI signals...</p>
          </div>
        </div>
      ) : signalsArray.length === 0 ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <p className="text-sm text-zinc-400">No signals match the selected filter</p>
          </div>
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          {signalsArray.map((signal, i) => {
            const isPositive = signal.signal === 'BUY'
            const signalColor = isPositive ? 'emerald' : signal.signal === 'SELL' ? 'red' : 'zinc'
            const bgColor = isPositive ? 'bg-emerald-950/30' : signal.signal === 'SELL' ? 'bg-red-950/30' : 'bg-zinc-900/30'
            const textColor = isPositive ? 'text-emerald-400' : signal.signal === 'SELL' ? 'text-red-400' : 'text-zinc-400'
            const borderColor = isPositive ? 'border-emerald-900/50' : signal.signal === 'SELL' ? 'border-red-900/50' : 'border-zinc-800'

            const strengthBadgeColor =
              signal.strength === 'STRONG'
                ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/50'
                : signal.strength === 'MODERATE'
                  ? 'bg-yellow-950/40 text-yellow-400 border-yellow-900/50'
                  : 'bg-zinc-800/40 text-zinc-400 border-zinc-700/50'

            return (
              <motion.div
                key={signal.symbol}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
                className={`border ${borderColor} rounded-lg p-4 ${bgColor} hover:border-opacity-100 transition-all`}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-semibold text-zinc-100">{signal.symbol}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded border ${strengthBadgeColor}`}>
                        {signal.strength}
                      </span>
                    </div>
                    <div className={`text-2xl font-black ${textColor}`}>
                      {signal.signal}
                    </div>
                  </div>

                  {/* Confidence gauge */}
                  <div className="text-right">
                    <div className="text-2xl font-black text-zinc-100">
                      {signal.confidence}%
                    </div>
                    <div className="text-[9px] text-zinc-500 font-medium">Confidence</div>
                  </div>
                </div>

                {/* Price Levels */}
                {signal.entryPrice && (
                  <div className="mb-3 space-y-1.5 text-xs border-t border-white/[0.05] pt-3">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Entry</span>
                      <span className="num font-medium text-zinc-300">${signal.entryPrice.toFixed(2)}</span>
                    </div>
                    {signal.targetPrice && (
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Target</span>
                        <span className={`num font-medium ${signal.signal === 'BUY' ? 'text-emerald-400' : 'text-red-400'}`}>
                          ${signal.targetPrice.toFixed(2)}
                        </span>
                      </div>
                    )}
                    {signal.stopLoss && (
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Stop Loss</span>
                        <span className="num font-medium text-red-400/70">${signal.stopLoss.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Reasons */}
                {signal.reasons.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[9px] text-zinc-500 font-medium uppercase tracking-wider mb-2">Signal Reasons</div>
                    <ul className="space-y-1">
                      {signal.reasons.map((reason, idx) => (
                        <li key={idx} className="text-xs text-zinc-400 flex items-start gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0 ${textColor}`} />
                          {reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            )
          })}
        </motion.div>
      )}
    </div>
  )
}
