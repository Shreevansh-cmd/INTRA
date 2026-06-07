import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { useMarket } from '@/context/MarketContext'

export default function LiveMarketOverview() {
  const { quotes, loading, error } = useMarket()

  if (loading && quotes.length === 0) {
    return (
      <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-6">
        <div className="space-y-3">
          <div className="h-4 bg-zinc-800 rounded w-24 animate-pulse" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 space-y-2"
              >
                <div className="h-3 bg-zinc-800 rounded w-12 animate-pulse" />
                <div className="h-5 bg-zinc-800 rounded w-20 animate-pulse" />
                <div className="h-3 bg-zinc-800 rounded w-16 animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100">Market Overview</h2>
          <p className="text-xs text-zinc-500 mt-1">
            {quotes.length > 0 ? 'Real-time quotes (10s refresh)' : 'Market data loading'}
          </p>
        </div>
        {error && (
          <div className="text-xs text-red-400 px-3 py-1 bg-red-950 bg-opacity-30 rounded border border-red-900">
            {error}
          </div>
        )}
      </div>

      {/* Grid of stocks */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {quotes.map((quote) => {
          const isPositive = quote.dp >= 0
          const changeColor = isPositive ? 'text-emerald-400' : 'text-red-400'
          const badgeBg = isPositive
            ? 'bg-emerald-950 border-emerald-900'
            : 'bg-red-950 border-red-900'

          return (
            <div
              key={quote.symbol}
              className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 hover:border-zinc-700 transition-colors group"
            >
              {/* Symbol */}
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-zinc-100 group-hover:text-zinc-50 transition-colors">
                  {quote.symbol}
                </h3>
              </div>

              {/* Price */}
              <div className="mb-3">
                <div className="text-lg font-semibold text-zinc-100">
                  ${quote.c.toFixed(2)}
                </div>
              </div>

              {/* Change badge */}
              <div className="flex items-center gap-2">
                <div className={`px-2 py-1 rounded text-xs font-medium border ${badgeBg} ${changeColor} flex items-center gap-1 whitespace-nowrap`}>
                  {isPositive ? (
                    <TrendingUp size={12} />
                  ) : (
                    <TrendingDown size={12} />
                  )}
                  {isPositive ? '+' : ''}{quote.dp.toFixed(2)}%
                </div>
                <span className={`text-xs ${changeColor} font-medium`}>
                  {isPositive ? '+' : ''}{quote.d.toFixed(2)}
                </span>
              </div>

              {/* Optional: Volume/Range indicator */}
              <div className="mt-3 pt-3 border-t border-zinc-800 text-xs text-zinc-500">
                <div className="flex justify-between">
                  <span>H: ${quote.h?.toFixed(2) || '-'}</span>
                  <span>L: ${quote.l?.toFixed(2) || '-'}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
