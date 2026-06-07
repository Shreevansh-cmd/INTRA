export interface Trade {
  id: string
  symbol: string
  type: 'BUY' | 'SELL'
  quantity: number
  entryPrice: number
  exitPrice?: number
  entryTime: number
  exitTime?: number
  status: 'OPEN' | 'CLOSED'
  pnl?: number
  pnlPercent?: number
}

export interface Position {
  symbol: string
  quantity: number
  avgEntryPrice: number
  currentPrice: number
  unrealizedPnl: number
  unrealizedPnlPercent: number
}

export interface Portfolio {
  initialCapital: number
  currentCapital: number
  totalInvested: number
  trades: Trade[]
  positions: Position[]
  totalPnl: number
  totalPnlPercent: number
  winRate: number
  totalTrades: number
  winningTrades: number
  losingTrades: number
  largestWin: number
  largestLoss: number
}

export const INITIAL_CAPITAL = 100000 // $100,000

export function createEmptyPortfolio(): Portfolio {
  return {
    initialCapital: INITIAL_CAPITAL,
    currentCapital: INITIAL_CAPITAL,
    totalInvested: 0,
    trades: [],
    positions: [],
    totalPnl: 0,
    totalPnlPercent: 0,
    winRate: 0,
    totalTrades: 0,
    winningTrades: 0,
    losingTrades: 0,
    largestWin: 0,
    largestLoss: 0,
  }
}

export function executeTrade(
  portfolio: Portfolio,
  symbol: string,
  type: 'BUY' | 'SELL',
  quantity: number,
  price: number
): { portfolio: Portfolio; trade: Trade } {
  const tradeId = `${symbol}-${Date.now()}-${Math.random()}`
  const tradeValue = quantity * price

  // Check if we have enough capital for BUY trades
  if (type === 'BUY' && tradeValue > portfolio.currentCapital) {
    throw new Error('Insufficient capital for this trade')
  }

  const newPortfolio = JSON.parse(JSON.stringify(portfolio))

  if (type === 'BUY') {
    // Check if position already exists
    const existingPosition = newPortfolio.positions.find((p: Position) => p.symbol === symbol)

    if (existingPosition) {
      // Add to existing position
      const totalQuantity = existingPosition.quantity + quantity
      const totalCost = existingPosition.quantity * existingPosition.avgEntryPrice + tradeValue
      existingPosition.avgEntryPrice = totalCost / totalQuantity
      existingPosition.quantity = totalQuantity
    } else {
      // Create new position
      newPortfolio.positions.push({
        symbol,
        quantity,
        avgEntryPrice: price,
        currentPrice: price,
        unrealizedPnl: 0,
        unrealizedPnlPercent: 0,
      })
    }

    newPortfolio.currentCapital -= tradeValue
    newPortfolio.totalInvested += tradeValue
  } else {
    // SELL
    const position = newPortfolio.positions.find((p: Position) => p.symbol === symbol)

    if (!position || position.quantity < quantity) {
      throw new Error('Insufficient quantity to sell')
    }

    const pnl = (price - position.avgEntryPrice) * quantity
    const pnlPercent = ((price - position.avgEntryPrice) / position.avgEntryPrice) * 100

    // Create closed trade
    const closedTrade: Trade = {
      id: tradeId,
      symbol,
      type,
      quantity,
      entryPrice: position.avgEntryPrice,
      exitPrice: price,
      entryTime: newPortfolio.trades.filter((t: Trade) => t.symbol === symbol && t.type === 'BUY').pop()?.entryTime || Date.now(),
      exitTime: Date.now(),
      status: 'CLOSED',
      pnl,
      pnlPercent,
    }

    newPortfolio.trades.push(closedTrade)
    newPortfolio.currentCapital += tradeValue

    // Update position
    position.quantity -= quantity
    if (position.quantity === 0) {
      newPortfolio.positions = newPortfolio.positions.filter((p: Position) => p.symbol !== symbol)
    }

    // Update P&L stats
    newPortfolio.totalPnl += pnl
    newPortfolio.totalTrades++

    if (pnl > 0) {
      newPortfolio.winningTrades++
      newPortfolio.largestWin = Math.max(newPortfolio.largestWin, pnl)
    } else if (pnl < 0) {
      newPortfolio.losingTrades++
      newPortfolio.largestLoss = Math.min(newPortfolio.largestLoss, pnl)
    }

    newPortfolio.winRate = newPortfolio.totalTrades > 0
      ? (newPortfolio.winningTrades / newPortfolio.totalTrades) * 100
      : 0
  }

  // Create open trade for BUY
  const trade: Trade = {
    id: tradeId,
    symbol,
    type,
    quantity,
    entryPrice: price,
    entryTime: Date.now(),
    status: 'OPEN',
  }

  if (type === 'BUY') {
    newPortfolio.trades.push(trade)
  }

  // Calculate total PnL
  newPortfolio.totalPnlPercent = (newPortfolio.totalPnl / newPortfolio.initialCapital) * 100

  return { portfolio: newPortfolio, trade }
}

export function updateCurrentPrices(
  portfolio: Portfolio,
  priceMap: Map<string, number>
): Portfolio {
  const updated = JSON.parse(JSON.stringify(portfolio))

  for (const position of updated.positions) {
    const currentPrice = priceMap.get(position.symbol)
    if (currentPrice) {
      position.currentPrice = currentPrice
      position.unrealizedPnl = (currentPrice - position.avgEntryPrice) * position.quantity
      position.unrealizedPnlPercent = ((currentPrice - position.avgEntryPrice) / position.avgEntryPrice) * 100
    }
  }

  return updated
}

export function getPortfolioStats(portfolio: Portfolio) {
  const unrealizedPnl = portfolio.positions.reduce((sum, p) => sum + p.unrealizedPnl, 0)
  const totalEquity = portfolio.currentCapital + portfolio.totalInvested + unrealizedPnl
  const equity = portfolio.initialCapital + portfolio.totalPnl + unrealizedPnl

  return {
    equity: Math.round(equity * 100) / 100,
    unrealizedPnl: Math.round(unrealizedPnl * 100) / 100,
    totalPnl: Math.round(portfolio.totalPnl * 100) / 100,
    return: ((equity - portfolio.initialCapital) / portfolio.initialCapital) * 100,
    numOpenPositions: portfolio.positions.length,
    numClosedTrades: portfolio.trades.filter((t: Trade) => t.status === 'CLOSED').length,
  }
}
