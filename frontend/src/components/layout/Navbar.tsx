import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  Bell,
  ChevronDown,
  Sparkles,
  Wifi,
  RefreshCw,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

const tickerItems = [
  { symbol: 'NIFTY', value: '22,487.65', change: '+0.64%', up: true },
  { symbol: 'SENSEX', value: '73,912.48', change: '+0.64%', up: true },
  { symbol: 'BANKNIFTY', value: '48,234.10', change: '-0.26%', up: false },
  { symbol: 'RELIANCE', value: '₹2,861.30', change: '+0.48%', up: true },
  { symbol: 'TCS', value: '₹4,021.50', change: '+1.24%', up: true },
  { symbol: 'HDFCBANK', value: '₹1,619.50', change: '-0.28%', up: false },
  { symbol: 'INFY', value: '₹1,463.20', change: '+0.49%', up: true },
  { symbol: 'GOLD', value: '₹71,240', change: '+0.32%', up: true },
  { symbol: 'USD/INR', value: 83.42, change: '+0.08%', up: true },
]

interface NavbarProps {
  activeSection: string
}

export default function Navbar({ activeSection }: NavbarProps) {
  const [notifications] = useState(5)
  const [aiPanelOpen, setAiPanelOpen] = useState(false)

  const sectionLabels: Record<string, string> = {
    dashboard: 'Dashboard Overview',
    market: 'Market Overview',
    signals: 'Trading Signals',
    watchlist: 'Watchlist',
    portfolio: 'Portfolio',
    'ai-analysis': 'AI Analysis',
    'paper-trading': 'Paper Trading',
    settings: 'Settings',
  }

  return (
    <header className="flex-shrink-0 z-10">
      {/* Ticker */}
      <div className="bg-zinc-950 border-b border-white/[0.04] overflow-hidden h-8 flex items-center">
        <div className="flex-shrink-0 px-3 bg-zinc-900 border-r border-white/[0.04] h-full flex items-center gap-1.5">
          <Wifi size={10} className="text-emerald-500" />
          <span className="text-[9px] font-bold text-zinc-400 tracking-widest">LIVE</span>
        </div>
        <div className="flex-1 overflow-hidden relative">
          <motion.div
            className="flex items-center gap-6 whitespace-nowrap px-4"
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          >
            {[...tickerItems, ...tickerItems].map((item, i) => (
              <span key={i} className="flex items-center gap-2 text-[10px]">
                <span className="font-bold text-zinc-500 tracking-wider">{item.symbol}</span>
                <span className="font-mono text-zinc-300">{item.value}</span>
                <span className={item.up ? 'text-emerald-500' : 'text-red-500'}>
                  {item.change}
                </span>
                <span className="text-zinc-800">|</span>
              </span>
            ))}
          </motion.div>
        </div>
        <div className="flex-shrink-0 px-3 flex items-center gap-1 text-[9px] text-zinc-600 border-l border-white/[0.04]">
          <RefreshCw size={8} className="animate-spin text-zinc-600" style={{ animationDuration: '3s' }} />
          <span>Syncing</span>
        </div>
      </div>

      {/* Main navbar */}
      <div className="bg-zinc-950 border-b border-white/[0.06] px-6 h-14 flex items-center gap-4">
        {/* Breadcrumb */}
        <div className="hidden lg:flex items-center gap-2 text-sm min-w-0">
          <span className="text-zinc-500 text-xs">INTRA</span>
          <span className="text-zinc-700">/</span>
          <span className="text-zinc-300 font-medium text-xs truncate">
            {sectionLabels[activeSection] || 'Dashboard'}
          </span>
        </div>

        {/* Search */}
        <div className="flex-1 max-w-sm relative">
          <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <Input
            placeholder="Search stocks, signals, sectors..."
            className="pl-9 h-8 text-xs bg-zinc-900 border-white/[0.06] focus-visible:border-zinc-700"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[8px] text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">
            ⌘K
          </kbd>
        </div>

        <div className="flex-1" />

        {/* Market status */}
        <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-md bg-emerald-500/5 border border-emerald-500/15">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="text-[9px] font-semibold text-emerald-500 tracking-wider uppercase">Market Open</span>
          <span className="text-[9px] text-zinc-500 num">09:15 – 15:30 IST</span>
        </div>

        {/* AI Assistant button */}
        <button
          onClick={() => setAiPanelOpen(!aiPanelOpen)}
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs font-medium hover:bg-zinc-800 hover:text-zinc-100 transition-all"
        >
          <Sparkles size={12} className="text-zinc-400" />
          <span>AI Assistant</span>
        </button>

        {/* Notifications */}
        <button
          className="relative w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 transition-all"
        >
          <Bell size={14} />
          {notifications > 0 && (
            <span
              className="absolute top-0 right-0 w-3.5 h-3.5 rounded-full bg-zinc-100 text-[8px] font-bold text-zinc-900 flex items-center justify-center border border-zinc-950"
            >
              {notifications}
            </span>
          )}
        </button>

        {/* User profile */}
        <button
          className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-lg hover:bg-zinc-900 transition-all group"
        >
          <div className="w-7 h-7 rounded bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-semibold text-zinc-100">
            AK
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-xs font-medium text-zinc-200">Arjun Kumar</div>
            <div className="text-[8px] text-zinc-500 uppercase tracking-wider">Pro Trader</div>
          </div>
          <ChevronDown size={12} className="text-zinc-500 group-hover:text-zinc-300 transition-colors" />
        </button>
      </div>
    </header>
  )
}
