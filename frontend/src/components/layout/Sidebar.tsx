import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  TrendingUp,
  Zap,
  Star,
  Briefcase,
  Brain,
  FlaskConical,
  Settings,
  ChevronLeft,
  ChevronRight,
  Activity,
  Cpu,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: null },
  { id: 'market', label: 'Market', icon: TrendingUp, badge: null },
  { id: 'signals', label: 'Signals', icon: Zap, badge: '6' },
  { id: 'watchlist', label: 'Watchlist', icon: Star, badge: '12' },
  { id: 'portfolio', label: 'Portfolio', icon: Briefcase, badge: null },
  { id: 'ai-analysis', label: 'AI Analysis', icon: Brain, badge: 'NEW' },
  { id: 'paper-trading', label: 'Paper Trading', icon: FlaskConical, badge: null },
  { id: 'settings', label: 'Settings', icon: Settings, badge: null },
]

interface SidebarProps {
  activeItem: string
  onItemClick: (id: string) => void
}

export default function Sidebar({ activeItem, onItemClick }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="relative flex flex-col h-full bg-zinc-950 border-r border-white/[0.06] z-20 overflow-hidden flex-shrink-0"
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-4 border-b border-white/[0.06]">
        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center">
          <Cpu size={14} className="text-zinc-400" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="text-xs font-bold tracking-[0.15em] text-zinc-100 uppercase">INTRA</div>
              <div className="text-[8px] text-zinc-500 font-medium tracking-wide uppercase">
                Institutional Terminal
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Market status */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mx-4 mt-4 mb-2 px-2.5 py-1.5 rounded-lg bg-zinc-900/50 border border-zinc-800 flex items-center gap-2"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
            <div>
              <div className="text-[9px] text-emerald-500 font-medium tracking-wider uppercase">Live Connection</div>
              <div className="text-[8px] text-zinc-500">NSE · BSE · MCX</div>
            </div>
            <Activity size={10} className="text-zinc-500 ml-auto" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nav items */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="px-2 pt-2 pb-1"
            >
              <span className="text-[9px] font-semibold text-zinc-600 tracking-widest uppercase">
                Navigation
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeItem === item.id
          return (
            <button
              key={item.id}
              onClick={() => onItemClick(item.id)}
              className={cn(
                'w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150 relative group',
                isActive
                  ? 'text-zinc-100 bg-zinc-900 border border-zinc-800'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/50',
                collapsed ? 'justify-center' : ''
              )}
              title={collapsed ? item.label : undefined}
            >
              {/* Active indicator */}
              {isActive && (
                <motion.div
                  layoutId="activeIndicator"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-zinc-400 rounded-full"
                />
              )}
              <Icon size={14} className={cn('flex-shrink-0', isActive ? 'text-zinc-100' : 'text-zinc-400 group-hover:text-zinc-200')} />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    className="flex-1 text-left truncate"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {!collapsed && item.badge && (
                <span className={cn(
                  'text-[8px] font-medium px-1.5 py-0.5 rounded',
                  item.badge === 'NEW'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-zinc-800 text-zinc-400'
                )}>
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Bottom section */}
      <div className="p-3 border-t border-white/[0.06]">
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mb-3 px-2.5 py-2.5 rounded-lg bg-zinc-900/50 border border-zinc-800"
            >
              <div className="flex items-center gap-1.5 mb-1">
                <Brain size={10} className="text-zinc-400" />
                <span className="text-[9px] font-semibold text-zinc-300 tracking-wider uppercase">System Engine v4.2</span>
              </div>
              <div className="flex items-center justify-between text-[8px] text-zinc-500 mt-1">
                <span>Model Load</span>
                <span className="text-emerald-500 font-medium">87.4% Optimized</span>
              </div>
              <div className="mt-1.5 h-0.5 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-zinc-500"
                  style={{ width: '87%' }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Collapse button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            'w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs text-zinc-500',
            'hover:text-zinc-300 hover:bg-zinc-900/50 transition-all duration-150'
          )}
        >
          {collapsed ? <ChevronRight size={14} /> : (
            <>
              <ChevronLeft size={14} />
              <span>Collapse Sidebar</span>
            </>
          )}
        </button>
      </div>
    </motion.aside>
  )
}
