import React from 'react'
import { ChevronDown } from 'lucide-react'

const TRADEABLE_SYMBOLS = ['AAPL', 'MSFT', 'TSLA', 'NVDA', 'AMZN']

interface SymbolSelectorProps {
  selectedSymbol: string
  onSymbolChange: (symbol: string) => void
}

export default function SymbolSelector({
  selectedSymbol,
  onSymbolChange,
}: SymbolSelectorProps) {
  const [isOpen, setIsOpen] = React.useState(false)

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 transition-colors group"
      >
        <span className="text-sm font-semibold text-zinc-100">{selectedSymbol}</span>
        <ChevronDown
          size={14}
          className={`text-zinc-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 left-0 w-48 bg-zinc-900 border border-zinc-800 rounded-lg shadow-lg z-50 overflow-hidden">
          {TRADEABLE_SYMBOLS.map((symbol) => (
            <button
              key={symbol}
              onClick={() => {
                onSymbolChange(symbol)
                setIsOpen(false)
              }}
              className={`w-full px-4 py-2.5 text-sm font-medium text-left transition-colors ${
                selectedSymbol === symbol
                  ? 'bg-zinc-800 text-zinc-100 border-l-2 border-emerald-500'
                  : 'text-zinc-300 hover:bg-zinc-800/50 hover:text-zinc-100'
              }`}
            >
              {symbol}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
