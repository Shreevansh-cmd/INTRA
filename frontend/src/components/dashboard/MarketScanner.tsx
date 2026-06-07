import React, { useEffect, useState } from 'react'
import { getScans, ScanResult } from '@/services/marketApi'
import { RefreshCw } from 'lucide-react'

export default function MarketScanner() {
  const [results, setResults] = useState<ScanResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetch = async () => {
    try {
      setLoading(true)
      const data = await getScans()
      setResults(data)
      setError(null)
    } catch (err) {
      console.error(err)
      setError('Scanner failed')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetch()
    const id = setInterval(fetch, 30000) // refresh every 30s
    return () => clearInterval(id)
  }, [])

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-zinc-100">Market Scanner</h3>
          <p className="text-xs text-zinc-500">Quick indicators: RSI / MACD</p>
        </div>
        <button onClick={fetch} className="text-zinc-400 hover:text-zinc-200">
          <RefreshCw size={16} />
        </button>
      </div>

      {error && <div className="text-xs text-red-400 mb-2">{error}</div>}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {loading && results.length === 0 ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="p-3 bg-zinc-900 border border-zinc-800 rounded-lg animate-pulse" />
          ))
        ) : (
          results.map(r => (
            <div key={r.symbol} className="p-3 bg-zinc-900 border border-zinc-800 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-semibold text-zinc-100">{r.symbol}</div>
                <div className="text-xs text-zinc-400">{r.rsi ?? '-'} RSI</div>
              </div>

              <div className="text-xs text-zinc-400 mb-2">MACD: {r.macdHist ?? '-'}</div>

              <div className="flex items-center gap-2">
                <div className={`px-2 py-0.5 rounded text-[11px] font-medium border ${r.scan?.oversold ? 'bg-emerald-950 border-emerald-900 text-emerald-400' : 'bg-zinc-900 border-zinc-800 text-zinc-400'}`}>
                  {r.scan?.oversold ? 'OVERSOLD' : '—'}
                </div>

                <div className={`px-2 py-0.5 rounded text-[11px] font-medium border ${r.scan?.overbought ? 'bg-red-950 border-red-900 text-red-400' : 'bg-zinc-900 border-zinc-800 text-zinc-400'}`}>
                  {r.scan?.overbought ? 'OVERBOUGHT' : '—'}
                </div>

                <div className={`px-2 py-0.5 rounded text-[11px] font-medium border ${r.scan?.macdBull ? 'bg-emerald-950 border-emerald-900 text-emerald-400' : 'bg-zinc-900 border-zinc-800 text-zinc-400'}`}>
                  {r.scan?.macdBull ? 'MACD+' : '—'}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
