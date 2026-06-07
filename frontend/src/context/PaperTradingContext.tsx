import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react'
import { useMarket } from '@/context/MarketContext'
import {
  Portfolio,
  createEmptyPortfolio,
  executeTrade as executeTradeUtil,
  updateCurrentPrices,
  getPortfolioStats,
} from '@/utils/paperTrading'

interface PaperTradingContextType {
  portfolio: Portfolio
  stats: ReturnType<typeof getPortfolioStats>
  executeBuy: (symbol: string, quantity: number, price: number) => void
  executeSell: (symbol: string, quantity: number, price: number) => void
  closeAllPositions: () => void
  resetPortfolio: () => void
  error: string | null
}

const PaperTradingContext = createContext<PaperTradingContextType | undefined>(undefined)

export function PaperTradingProvider({ children }: { children: ReactNode }) {
  const { quotes } = useMarket()
  const [portfolio, setPortfolio] = useState<Portfolio>(createEmptyPortfolio())
  const [error, setError] = useState<string | null>(null)

  // Update current prices when quotes change
  React.useEffect(() => {
    const priceMap = new Map(quotes.map(q => [q.symbol, q.c]))
    setPortfolio(prev => updateCurrentPrices(prev, priceMap))
  }, [quotes])

  const executeBuy = useCallback((symbol: string, quantity: number, price: number) => {
    try {
      const { portfolio: newPortfolio } = executeTradeUtil(portfolio, symbol, 'BUY', quantity, price)
      setPortfolio(newPortfolio)
      setError(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Trade execution failed'
      setError(message)
    }
  }, [portfolio])

  const executeSell = useCallback((symbol: string, quantity: number, price: number) => {
    try {
      const { portfolio: newPortfolio } = executeTradeUtil(portfolio, symbol, 'SELL', quantity, price)
      setPortfolio(newPortfolio)
      setError(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Trade execution failed'
      setError(message)
    }
  }, [portfolio])

  const closeAllPositions = useCallback(() => {
    let updatedPortfolio = portfolio
    const priceMap = new Map(quotes.map(q => [q.symbol, q.c]))

    for (const position of portfolio.positions) {
      const currentPrice = priceMap.get(position.symbol) || position.currentPrice
      try {
        const { portfolio: newPortfolio } = executeTradeUtil(
          updatedPortfolio,
          position.symbol,
          'SELL',
          position.quantity,
          currentPrice
        )
        updatedPortfolio = newPortfolio
      } catch (err) {
        console.error(`Failed to close position for ${position.symbol}:`, err)
      }
    }

    setPortfolio(updatedPortfolio)
    setError(null)
  }, [portfolio, quotes])

  const resetPortfolio = useCallback(() => {
    setPortfolio(createEmptyPortfolio())
    setError(null)
  }, [])

  const stats = getPortfolioStats(portfolio)

  const value: PaperTradingContextType = {
    portfolio,
    stats,
    executeBuy,
    executeSell,
    closeAllPositions,
    resetPortfolio,
    error,
  }

  return (
    <PaperTradingContext.Provider value={value}>
      {children}
    </PaperTradingContext.Provider>
  )
}

export function usePaperTrading(): PaperTradingContextType {
  const context = useContext(PaperTradingContext)
  if (context === undefined) {
    throw new Error('usePaperTrading must be used within PaperTradingProvider')
  }
  return context
}
