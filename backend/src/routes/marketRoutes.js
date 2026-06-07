const express = require("express");
const axios = require("axios");

const router = express.Router();

const FINNHUB_BASE_URL = "https://finnhub.io/api/v1";
const API_KEY = process.env.FINNHUB_API_KEY;

// Single stock quote
router.get("/quote/:symbol", async (req, res) => {
    try {
        const symbol = req.params.symbol;

        const response = await axios.get(
            `${FINNHUB_BASE_URL}/quote?symbol=${symbol}&token=${API_KEY}`
        );

        res.json(response.data);

    } catch (error) {
        console.error("Error fetching quote:", error.message);

        res.status(500).json({
            error: "Failed to fetch stock data",
        });
    }
});

// Multiple stocks - scalable route
router.get("/quotes", async (req, res) => {
    try {
        const symbols = ["AAPL", "MSFT", "TSLA", "NVDA", "AMZN"];

        // Fetch all quotes simultaneously
        const quotePromises = symbols.map((symbol) =>
            axios.get(
                `${FINNHUB_BASE_URL}/quote?symbol=${symbol}&token=${API_KEY}`
            )
        );

        const responses = await Promise.all(quotePromises);

        // Transform responses into clean format
        const quotes = responses.map((response, index) => ({
            symbol: symbols[index],
            c: response.data.c, // current price
            d: response.data.d, // change
            dp: response.data.dp, // percent change
            h: response.data.h, // high
            l: response.data.l, // low
            o: response.data.o, // open
            pc: response.data.pc, // previous close
            t: response.data.t, // timestamp
        }));

        res.json(quotes);

    } catch (error) {
        console.error("Error fetching multiple quotes:", error.message);

        res.status(500).json({
            error: "Failed to fetch market data",
        });
    }
});

// ─── Mock candle generator (used as fallback when Finnhub has no data) ───────

function generateMockCandles(symbol, resolution, count = 100) {
    // Seed price from symbol name so each symbol looks different
    const seedPrices = { AAPL: 185, MSFT: 415, TSLA: 175, NVDA: 880, AMZN: 190 };
    let price = seedPrices[symbol] || 100;

    const resolutionMinutes = {
        '1': 1, '5': 5, '15': 15, '30': 30,
        '60': 60, '240': 240, 'D': 1440,
    };
    const intervalSec = (resolutionMinutes[resolution] || 5) * 60;

    const now = Math.floor(Date.now() / 1000);
    // Start `count` bars ago, snapped to interval
    const startTime = Math.floor((now - count * intervalSec) / intervalSec) * intervalSec;

    const candles = [];
    for (let i = 0; i < count; i++) {
        const t = startTime + i * intervalSec;
        const open = parseFloat(price.toFixed(2));
        const change = (Math.random() - 0.48) * price * 0.012;
        const close = parseFloat(Math.max(1, price + change).toFixed(2));
        const high = parseFloat(Math.max(open, close, open + Math.random() * price * 0.005).toFixed(2));
        const low  = parseFloat(Math.min(open, close, open - Math.random() * price * 0.005).toFixed(2));
        const volume = Math.floor(Math.random() * 5000000 + 500000);
        candles.push({ timestamp: t, open, high, low, close, volume });
        price = close;
    }
    return candles;
}

// Candle data - OHLC for charting
router.get("/candles/:symbol", async (req, res) => {
    try {
        const { symbol } = req.params;
        const { resolution = "5", from, to } = req.query;

        // Adjust default lookback based on resolution
        const toTime = to ? parseInt(to, 10) : Math.floor(Date.now() / 1000);
        const lookback = (resolution === 'D' || resolution === 'W' || resolution === 'M')
            ? 90 * 24 * 60 * 60
            : 5 * 24 * 60 * 60;
        const fromTime = from ? parseInt(from, 10) : toTime - lookback;

        console.log(`[candles] ${symbol} resolution=${resolution} from=${fromTime} to=${toTime}`);

        let candles = [];
        let usedMock = false;

        try {
            const response = await axios.get(`${FINNHUB_BASE_URL}/candle`, {
                params: { symbol, resolution, from: fromTime, to: toTime, token: API_KEY },
                timeout: 10000,
            });

            const data = response.data;
            console.log(`[candles] Finnhub raw response keys: ${Object.keys(data || {}).join(', ')}`);
            console.log(`[candles] Finnhub status="${data?.s}", t.length=${data?.t?.length ?? 'N/A'}`);

            if (data?.s === 'ok' && Array.isArray(data.t) && data.t.length > 0) {
                candles = data.t.map((timestamp, i) => ({
                    timestamp,
                    open:   data.o[i],
                    high:   data.h[i],
                    low:    data.l[i],
                    close:  data.c[i],
                    volume: data.v?.[i] || 0,
                }));
                console.log(`[candles] Got ${candles.length} real candles from Finnhub`);
            } else {
                // no_data, rate limit, or malformed — use mock
                console.warn(`[candles] Finnhub returned no usable data (status="${data?.s}") — using mock data`);
                usedMock = true;
                candles = generateMockCandles(symbol, resolution, 120);
            }
        } catch (finnhubErr) {
            console.warn(`[candles] Finnhub request failed: ${finnhubErr.message} — using mock data`);
            usedMock = true;
            candles = generateMockCandles(symbol, resolution, 120);
        }

        res.json({ symbol, resolution, data: candles, mock: usedMock });

    } catch (error) {
        console.error("Error in candle route:", error.message);
        res.status(500).json({ error: "Failed to fetch candle data" });
    }
});

// Simple market scanner - computes RSI(14) and MACD histogram from Finnhub candles
router.get("/scan", async (req, res) => {
    try {
        const symbols = req.query.symbols
            ? String(req.query.symbols).split(',').map(s => s.trim().toUpperCase())
            : ["AAPL", "MSFT", "TSLA", "NVDA", "AMZN"];

        // Helper: simple RSI calculation
        const calculateRSI = (closes, period = 14) => {
            if (!closes || closes.length <= period) return 0;
            let gains = 0, losses = 0;
            for (let i = closes.length - period; i < closes.length; i++) {
                const change = closes[i] - closes[i - 1];
                if (change > 0) gains += change; else losses += Math.abs(change);
            }
            const avgGain = gains / period;
            const avgLoss = losses / period || 1;
            const rs = avgGain / avgLoss;
            return 100 - 100 / (1 + rs);
        };

        // Helper: simple EMA
        const calculateEMA = (values, period) => {
            if (!values || values.length < period) return 0;
            const k = 2 / (period + 1);
            let ema = values.slice(0, period).reduce((s, v) => s + v, 0) / period;
            for (let i = period; i < values.length; i++) {
                ema = values[i] * k + ema * (1 - k);
            }
            return ema;
        };

        const scanPromises = symbols.map(async (symbol) => {
            try {
                const now = Math.floor(Date.now() / 1000);
                const from = now - 7 * 24 * 60 * 60; // 1 week
                const resp = await axios.get(`${FINNHUB_BASE_URL}/candle`, { params: { symbol, resolution: '5', from, to: now, token: API_KEY } });
                if (!resp.data || resp.data.s === 'no_data') {
                    return { symbol, error: 'no_data' };
                }

                const closes = resp.data.c || [];
                const highs = resp.data.h || [];
                const lows = resp.data.l || [];

                const rsi = calculateRSI(closes, 14);
                // MACD histogram: ema12 - ema26
                const ema12 = calculateEMA(closes, 12);
                const ema26 = calculateEMA(closes, 26);
                const macdHist = ema12 - ema26;

                return {
                    symbol,
                    rsi: parseFloat(rsi.toFixed(2)),
                    macdHist: parseFloat(macdHist.toFixed(4)),
                    scan: {
                        oversold: rsi < 30,
                        overbought: rsi > 70,
                        macdBull: macdHist > 0,
                    }
                };
            } catch (err) {
                console.error('Scan error', err.message || err);
                return { symbol, error: 'fetch_failed' };
            }
        });

        const results = await Promise.all(scanPromises);
        res.json(results);
    } catch (error) {
        console.error('Error running scanner:', error.message || error);
        res.status(500).json({ error: 'Failed to run scanner' });
    }
});

module.exports = router;