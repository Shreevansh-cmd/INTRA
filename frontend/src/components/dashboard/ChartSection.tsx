import React from 'react'
import { BarChart2 } from 'lucide-react'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import ChartContainer from '@/components/charts/ChartContainer'

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ChartSection() {
  return (
    <Card className="overflow-hidden bg-zinc-950 border-zinc-800">
      <CardHeader className="border-b border-zinc-800 bg-black/30 pb-3">
        <div className="flex items-center gap-2">
          <BarChart2 size={14} className="text-zinc-400" />
          <span className="text-xs text-zinc-400 font-medium uppercase tracking-wider">
            Professional Charting System
          </span>
        </div>
      </CardHeader>

      <CardContent className="p-4 bg-zinc-950">
        {/* Professional Trading Chart with Container Controls */}
        <ChartContainer
          initialSymbol="AAPL"
          initialTimeframe="5m"
          height={500}
        />
      </CardContent>
    </Card>
  )
}

/**
 * OLD CODE REMOVED
 * 
 * This file previously contained:
 * - Basic SVG candlestick chart
 * - Manual indicator calculations
 * - Complex state management
 * 
 * MIGRATED TO NEW ARCHITECTURE:
 * - TradingChart.tsx: Professional lightweight-charts component
 * - ChartContainer.tsx: Chart controls and symbol selection
 * - useChartData.ts: Candle caching and realtime updates
 * - indicators/: Professional indicator architecture
 */


