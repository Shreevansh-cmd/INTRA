import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { LayoutDashboard } from 'lucide-react'
import Sidebar from '@/components/layout/Sidebar'
import Navbar from '@/components/layout/Navbar'
import HeroSection from '@/components/dashboard/HeroSection'
import SignalCardsGrid from '@/components/dashboard/SignalCardsGrid'
import MarketOverview from '@/components/dashboard/MarketOverview'
import ChartSection from '@/components/dashboard/ChartSection'
import AIAssistantPanel from '@/components/dashboard/AIAssistantPanel'
import MarketHeatmap from '@/components/dashboard/MarketHeatmap'
import LiveMarketOverview from '@/components/dashboard/LiveMarketOverview'
import MarketScanner from '@/components/dashboard/MarketScanner'

export default function App() {
  
  const [activeSection, setActiveSection] = useState('dashboard')

  return (
    
    
    <div className="flex h-screen bg-background text-zinc-200 overflow-hidden relative">
      {/* Very quiet background grid */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-[0.4]">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.003) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.003) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      {/* Sidebar */}
      <Sidebar activeItem={activeSection} onItemClick={setActiveSection} />

      {/* Main area */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        <Navbar activeSection={activeSection} />

        {/* Scrollable content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-5 lg:p-6">
            {activeSection === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="space-y-6 max-w-[1600px] mx-auto"
              >
                {/* Hero */}
                <HeroSection />

                {/* Live Market Overview */}
                <LiveMarketOverview />

                {/* Market Scanner */}
                <MarketScanner />

                {/* 3-column grid: main content + right sidebar */}
                <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
                  {/* Left/Main column */}
                  <div className="space-y-6 min-w-0">
                    {/* Chart */}
                    <ChartSection />
                    {/* Signals */}
                    <SignalCardsGrid />
                    {/* Market overview */}
                    <MarketOverview />
                    {/* Heatmap */}
                    <MarketHeatmap />
                  </div>

                  {/* Right sidebar: AI panel */}
                  <div className="min-w-0">
                    <div className="xl:sticky xl:top-0">
                      <AIAssistantPanel />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection !== 'dashboard' && (
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col items-center justify-center min-h-[60vh] text-center"
              >
                <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4 mx-auto text-zinc-400">
                  <LayoutDashboard size={18} />
                </div>
                <h2 className="text-sm font-bold text-zinc-100 mb-2 capitalize">
                  {activeSection.replace(/-/g, ' ')}
                </h2>
                <p className="text-zinc-500 text-xs max-w-sm">
                  This section is currently under development. The institutional terminal is processing real-time analytical feeds.
                </p>
                <button
                  onClick={() => setActiveSection('dashboard')}
                  className="mt-6 px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs font-medium hover:bg-zinc-800 hover:text-zinc-100 transition-all"
                >
                  ← Back to Dashboard
                </button>
              </motion.div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}