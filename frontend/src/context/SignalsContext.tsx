import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react'
import { useMarket } from '@/context/MarketContext'
import { getCandles } from '@/services/marketApi'
import { generateSignal, TradingSignal } from '@/utils/signalGenerator'

interface SignalsContextType {
  signals: Map<string, TradingSignal>
  loading: boolean
  error: string | null
}

const SignalsContext = createContext<SignalsContextType | undefined>(undefined)

const TRADEABLE_SYMBOLS = ['AAPL', 'MSFT', 'TSLA', 'NVDA', 'AMZN']
const SIGNAL_REFRESH_INTERVAL = 30000 // 30 seconds

export function SignalsProvider({ children }: { children: ReactNode }) {
  const { quotes } = useMarket()
  const [signals, setSignals] = useState<Map<string, TradingSignal>>(new Map())
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const generateAllSignals = async () => {
      try {
        setLoading(true)
        const signalsMap = new Map<string, TradingSignal>()

        // Generate signals for all tradeable symbols
        for (const symbol of TRADEABLE_SYMBOLS) {
          try {
            const response = await getCandles(symbol, '5') // 5-minute candles
            if (response.data.length > 0) {
              const signal = generateSignal(response.data, symbol)
              signalsMap.set(symbol, signal)
            }
          } catch (err) {
            console.error(`Error generating signal for ${symbol}:`, err)
          }
        }

        setSignals(signalsMap)
        setError(null)
      } catch (err) {
        console.error('Error generating signals:', err)
        setError('Failed to generate trading signals')
      } finally {
        setLoading(false)
      }
    }

    // Initial generation
    generateAllSignals()

    // Set up periodic refresh
    const interval = setInterval(generateAllSignals, SIGNAL_REFRESH_INTERVAL)

    return () => clearInterval(interval)
  }, [])

  const value: SignalsContextType = {
    signals,
    loading,
    error,
  }

  return (
    <SignalsContext.Provider value={value}>
      {children}
    </SignalsContext.Provider>
  )
}

export function useSignals(): SignalsContextType {
  const context = useContext(SignalsContext)
  if (context === undefined) {
    throw new Error('useSignals must be used within SignalsProvider')
  }
  return context
}
