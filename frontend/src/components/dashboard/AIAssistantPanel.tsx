import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Brain,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Newspaper,
  Lightbulb,
  ChevronRight,
  Sparkles,
  Clock,
  Flame,
  X,
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { mockAIInsights } from '@/data/mockData'
import type { AIInsight } from '@/types'

const typeConfig = {
  analysis: { icon: Brain, color: '#71717a', bg: 'rgba(113,113,122,0.06)', border: 'rgba(113,113,122,0.15)', label: 'Analysis' },
  opportunity: { icon: Lightbulb, color: '#f59e0b', bg: 'rgba(245,158,11,0.06)', border: 'rgba(245,158,11,0.15)', label: 'Opportunity' },
  alert: { icon: AlertTriangle, color: '#ef4444', bg: 'rgba(239,68,68,0.06)', border: 'rgba(239,68,68,0.15)', label: 'Alert' },
  news: { icon: Newspaper, color: '#3b82f6', bg: 'rgba(59,130,246,0.06)', border: 'rgba(59,130,246,0.15)', label: 'News' },
}

const sentimentVariant = {
  BULLISH: 'bullish' as const,
  BEARISH: 'bearish' as const,
  NEUTRAL: 'neutral' as const,
  CAUTIOUS: 'cautious' as const,
}

const trendingTopics = [
  { name: 'IT Sector', score: 94, up: true },
  { name: 'NBFC', score: 82, up: true },
  { name: 'Pharma', score: 28, up: false },
  { name: 'Banking', score: 55, up: false },
  { name: 'Auto', score: 71, up: true },
]

function InsightCard({ insight }: { insight: AIInsight }) {
  const [expanded, setExpanded] = useState(false)
  const cfg = typeConfig[insight.type]
  const TypeIcon = cfg.icon

  return (
    <motion.div
      layout
      className="rounded-lg border border-white/[0.04] p-3 cursor-pointer bg-zinc-900/30 hover:border-white/[0.08] transition-all duration-150"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start gap-2.5">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
          style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}
        >
          <TypeIcon size={12} style={{ color: cfg.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className="text-[11px] font-bold text-zinc-200 leading-tight">{insight.title}</div>
            <Badge variant={sentimentVariant[insight.sentiment]} className="text-[8px] flex-shrink-0">
              {insight.sentiment}
            </Badge>
          </div>
          <AnimatePresence>
            {expanded && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="text-[10px] text-zinc-400 leading-relaxed mb-2"
              >
                {insight.content}
              </motion.p>
            )}
          </AnimatePresence>
          {!expanded && (
            <p className="text-[10px] text-zinc-500 leading-relaxed line-clamp-1 mb-1.5">
              {insight.content}
            </p>
          )}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[9px] text-zinc-600 flex items-center gap-1">
                <Clock size={8} />{insight.timestamp}
              </span>
              <span className="text-[9px] font-medium" style={{ color: cfg.color }}>
                {insight.confidence}% confidence
              </span>
            </div>
            <div className="flex items-center gap-1">
              {insight.tags.slice(0, 2).map(tag => (
                <span key={tag} className="text-[8px] px-1.5 py-0.5 rounded bg-zinc-950 text-zinc-500 border border-zinc-800">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default function AIAssistantPanel() {
  const [isTyping, setIsTyping] = useState(false)
  const [query, setQuery] = useState('')
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      content: 'Market breadth is positive today. 68% of NIFTY 50 stocks are trading above their 20-day EMA. IT sector showing strong momentum with institutional buying.',
    },
  ])

  const handleSend = () => {
    if (!query.trim()) return
    setMessages(prev => [...prev, { role: 'user', content: query }])
    setQuery('')
    setIsTyping(true)
    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          role: 'ai',
          content: 'Based on current market conditions and technical analysis, I recommend focusing on IT sector plays. INFY and TCS are showing strong breakout signals with institutional accumulation patterns.',
        },
      ])
      setIsTyping(false)
    }, 1500)
  }

  return (
    <div className="space-y-4">
      {/* AI Panel header */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center">
          <Brain size={14} className="text-zinc-400" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-1.5">
            AI Assistant
          </h2>
          <p className="text-[10px] text-zinc-500">Powered by INTRA-GPT v4.2</p>
        </div>
      </div>

      {/* Chat panel */}
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-white/[0.04] pb-3">
          <CardTitle className="text-xs font-bold text-zinc-300">
            Market Intelligence Chat
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {/* Messages */}
          <div className="p-4 space-y-3 max-h-52 overflow-y-auto">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 text-[9px] font-bold border ${
                    msg.role === 'ai'
                      ? 'bg-zinc-900 border-zinc-800 text-zinc-400'
                      : 'bg-zinc-800 border-zinc-700/80 text-zinc-300'
                  }`}
                >
                  {msg.role === 'ai' ? <Brain size={10} /> : 'AK'}
                </div>
                <div
                  className={`max-w-[80%] rounded-lg px-3 py-2 text-[10px] leading-relaxed border ${
                    msg.role === 'ai'
                      ? 'bg-zinc-900/50 border-white/[0.03] text-zinc-300'
                      : 'bg-zinc-800 border-zinc-700 text-zinc-200 ml-auto'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex gap-2.5">
                <div className="w-6 h-6 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                  <Brain size={10} className="text-zinc-500" />
                </div>
                <div className="bg-zinc-900/50 border border-white/[0.03] rounded-lg px-3 py-2 flex items-center gap-1">
                  {[0, 1, 2].map(i => (
                    <motion.div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-zinc-500"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-white/[0.04] flex items-center gap-2">
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Ask about market conditions, signals..."
              className="flex-1 bg-transparent text-[11px] text-zinc-300 placeholder:text-zinc-650 focus:outline-none"
            />
            <button
              onClick={handleSend}
              className="w-6 h-6 rounded-lg bg-zinc-850 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-all"
            >
              <ChevronRight size={12} />
            </button>
          </div>
        </CardContent>
      </Card>

      {/* AI Insights */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-xs font-bold text-zinc-300">
            <Brain size={10} className="text-zinc-500" />
            AI Insights
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {mockAIInsights.map((insight) => (
            <InsightCard key={insight.id} insight={insight} />
          ))}
        </CardContent>
      </Card>

      {/* Trending Sectors */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-xs font-bold text-zinc-300">
            <Flame size={10} className="text-zinc-500" />
            Trending Sectors
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {trendingTopics.map((topic, i) => (
            <div key={topic.name} className="flex items-center gap-3">
              <span className="text-[10px] text-zinc-600 w-4 font-mono">{i + 1}</span>
              <div className="flex-1">
                <div className="flex justify-between mb-1">
                  <span className="text-[11px] text-zinc-300 font-medium">{topic.name}</span>
                  <span className={`text-[9px] font-bold ${topic.up ? 'text-emerald-500' : 'text-red-500'}`}>
                    {topic.up ? '▲' : '▼'} {topic.score}
                  </span>
                </div>
                <div className="h-1 rounded-full bg-zinc-800 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      backgroundColor: topic.up ? '#10b981' : '#ef4444'
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${topic.score}%` }}
                    transition={{ duration: 0.8, delay: i * 0.08 }}
                  />
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
