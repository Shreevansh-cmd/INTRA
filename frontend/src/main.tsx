import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { SocketProvider } from './context/SocketContext'
import { MarketProvider } from './context/MarketContext'
import { SignalsProvider } from './context/SignalsContext'
import { PaperTradingProvider } from './context/PaperTradingContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* SocketProvider must sit outside MarketProvider so MarketContext
        can consume useRealtimeQuotes which depends on SocketContext */}
    <SocketProvider>
      <MarketProvider>
        <SignalsProvider>
          <PaperTradingProvider>
            <App />
          </PaperTradingProvider>
        </SignalsProvider>
      </MarketProvider>
    </SocketProvider>
  </React.StrictMode>
)
