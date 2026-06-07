import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Quote interface for type safety
export interface MarketQuote {
  symbol: string;
  c: number; // current price
  d: number; // change
  dp: number; // percent change
  h?: number; // high
  l?: number; // low
  o?: number; // open
  pc?: number; // previous close
  t?: number; // timestamp
}

// Candle data interface for charting
export interface Candle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface CandleResponse {
  symbol: string;
  resolution: string;
  data: Candle[];
}

// Fetch single stock quote
export const getQuote = async (symbol: string): Promise<MarketQuote> => {
  try {
    const response = await API.get<MarketQuote>(`/market/quote/${symbol}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching quote for ${symbol}:`, error);
    throw error;
  }
};

// Fetch multiple stock quotes simultaneously
export const getQuotes = async (): Promise<MarketQuote[]> => {
  try {
    const response = await API.get<MarketQuote[]>(`/market/quotes`);
    return response.data;
  } catch (error) {
    console.error("Error fetching multiple quotes:", error);
    throw error;
  }
};

// Fetch candle data for charting
export const getCandles = async (
  symbol: string,
  resolution: string = "5",
  from?: number,
  to?: number
): Promise<CandleResponse> => {
  try {
    const params = new URLSearchParams();
    params.append("resolution", resolution);
    if (from) params.append("from", from.toString());
    if (to) params.append("to", to.toString());

    const response = await API.get<CandleResponse>(
      `/market/candles/${symbol}?${params}`
    );
    return response.data;
  } catch (error) {
    console.error(`Error fetching candles for ${symbol}:`, error);
    throw error;
  }
};

// Simple market scan
export interface ScanResult {
  symbol: string;
  rsi?: number;
  macdHist?: number;
  scan?: {
    oversold?: boolean;
    overbought?: boolean;
    macdBull?: boolean;
  };
  error?: string;
}

export const getScans = async (symbols?: string[]): Promise<ScanResult[]> => {
  try {
    const params = symbols ? `?symbols=${symbols.join(',')}` : '';
    const response = await API.get<ScanResult[]>(`/market/scan${params}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching scans:', error);
    throw error;
  }
};