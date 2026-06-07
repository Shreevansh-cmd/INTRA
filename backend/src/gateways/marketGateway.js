const { getFinnhubStream } = require("../services/finnhubStream");

// ─── Configuration ────────────────────────────────────────────────────────────

const DEFAULT_SYMBOLS = ["AAPL", "MSFT", "TSLA", "NVDA", "AMZN"];

/**
 * Throttle interval in ms per symbol for broadcast.
 * Prevents flooding clients when Finnhub sends rapid ticks.
 */
const BROADCAST_THROTTLE_MS = 1000;

// ─── Internal State ───────────────────────────────────────────────────────────

/**
 * In-memory cache of latest known quote per symbol.
 * Used to send a snapshot to newly connected clients.
 * @type {Map<string, import('./types').QuoteUpdatePayload>}
 */
const latestQuotes = new Map();

/**
 * Last broadcast timestamp per symbol (throttle tracking).
 * @type {Map<string, number>}
 */
const lastBroadcast = new Map();

// ─── Gateway Initializer ──────────────────────────────────────────────────────

/**
 * Attaches all Socket.IO event handlers and wires up the Finnhub stream.
 * @param {import('socket.io').Server} io
 */
function initMarketGateway(io) {
  const stream = getFinnhubStream();

  // ── Subscribe to default symbols ──────────────────────────────────────────

  for (const symbol of DEFAULT_SYMBOLS) {
    stream.subscribe(symbol);
  }

  stream.connect();

  // ── Forward stream status changes to all clients ──────────────────────────

  stream.on("status", (status) => {
    console.log(`[MarketGateway] Stream status → ${status}`);
    io.emit("stream:status", { status });
  });

  // ── Receive ticks from FinnhubStreamService ───────────────────────────────

  stream.on("tick", (tick) => {
    const { symbol, price, timestamp, volume } = tick;

    // Throttle: only broadcast if enough time has elapsed since last broadcast
    const now = Date.now();
    const lastTime = lastBroadcast.get(symbol) || 0;
    if (now - lastTime < BROADCAST_THROTTLE_MS) return;
    lastBroadcast.set(symbol, now);

    // Compute change vs cached previous price
    const cached = latestQuotes.get(symbol);
    const prevPrice = cached ? cached.price : price;
    const change = parseFloat((price - prevPrice).toFixed(4));
    const changePercent =
      prevPrice !== 0
        ? parseFloat(((change / prevPrice) * 100).toFixed(3))
        : 0;

    /** @type {QuoteUpdatePayload} */
    const payload = {
      symbol,
      price,
      timestamp,
      volume,
      change,
      changePercent,
    };

    // Update cache
    latestQuotes.set(symbol, payload);

    // Fan-out to all connected clients
    io.emit("quote:update", payload);
  });

  // ── Socket.IO connection handler ──────────────────────────────────────────

  io.on("connection", (socket) => {
    const clientId = socket.id.slice(0, 8);
    console.log(`[MarketGateway] Client connected: ${clientId}`);

    // Send current snapshot so the client isn't blank on cold start
    if (latestQuotes.size > 0) {
      socket.emit("quote:snapshot", Array.from(latestQuotes.values()));
    }

    // Send current stream status immediately
    socket.emit("stream:status", { status: stream.getStatus() });

    // ── Dynamic symbol subscription ────────────────────────────────────────

    socket.on("subscribe:symbol", (data) => {
      const symbol =
        typeof data === "string"
          ? data.toUpperCase()
          : String(data?.symbol || "").toUpperCase();

      if (!symbol) return;

      console.log(`[MarketGateway] ${clientId} subscribed to ${symbol}`);
      stream.subscribe(symbol);

      // Send latest cached quote for this symbol immediately if available
      const cached = latestQuotes.get(symbol);
      if (cached) {
        socket.emit("quote:update", cached);
      }
    });

    socket.on("unsubscribe:symbol", (data) => {
      const symbol =
        typeof data === "string"
          ? data.toUpperCase()
          : String(data?.symbol || "").toUpperCase();

      if (!symbol) return;

      // Only truly unsubscribe from Finnhub if no other clients need it
      // For simplicity we keep default symbols always subscribed
      if (!DEFAULT_SYMBOLS.includes(symbol)) {
        stream.unsubscribe(symbol);
      }
    });

    // ── Disconnect ─────────────────────────────────────────────────────────

    socket.on("disconnect", (reason) => {
      console.log(`[MarketGateway] Client disconnected: ${clientId} (${reason})`);
    });
  });

  console.log("[MarketGateway] Initialized ✓");
}

module.exports = { initMarketGateway };
