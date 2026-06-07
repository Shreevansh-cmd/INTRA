const WebSocket = require("ws");
const EventEmitter = require("events");

// ─── Constants ───────────────────────────────────────────────────────────────

const FINNHUB_WS_URL = "wss://ws.finnhub.io";
const MAX_RETRIES = 8;
const BASE_DELAY_MS = 1000;
const MAX_DELAY_MS = 30000;

// ─── Stream Status Enum ───────────────────────────────────────────────────────

/** @typedef {'connecting' | 'connected' | 'reconnecting' | 'disconnected'} StreamStatus */

// ─── FinnhubStreamService ─────────────────────────────────────────────────────

class FinnhubStreamService extends EventEmitter {
  constructor(apiKey) {
    super();

    if (!apiKey) {
      throw new Error("FinnhubStreamService: API key is required");
    }

    this._apiKey = apiKey;
    this._ws = null;
    this._status = "disconnected";
    this._retryCount = 0;
    this._retryTimer = null;
    this._destroyed = false;

    /** @type {Set<string>} */
    this._subscribedSymbols = new Set();
  }

  // ── Public API ──────────────────────────────────────────────────────────────

  /** Connect to the Finnhub WebSocket stream */
  connect() {
    if (this._destroyed) return;
    if (this._ws && this._ws.readyState === WebSocket.OPEN) return;

    this._setStatus("connecting");

    const url = `${FINNHUB_WS_URL}?token=${this._apiKey}`;
    const ws = new WebSocket(url);
    this._ws = ws;

    ws.on("open", () => this._onOpen());
    ws.on("message", (data) => this._onMessage(data));
    ws.on("error", (err) => this._onError(err));
    ws.on("close", (code, reason) => this._onClose(code, reason));
  }

  /**
   * Subscribe to live trades for a symbol
   * @param {string} symbol
   */
  subscribe(symbol) {
    const sym = symbol.toUpperCase();
    this._subscribedSymbols.add(sym);

    if (this._ws && this._ws.readyState === WebSocket.OPEN) {
      this._sendSubscribe(sym);
    }
    // If not connected yet, subscription will be sent in _onOpen()
  }

  /**
   * Unsubscribe from a symbol
   * @param {string} symbol
   */
  unsubscribe(symbol) {
    const sym = symbol.toUpperCase();
    this._subscribedSymbols.delete(sym);

    if (this._ws && this._ws.readyState === WebSocket.OPEN) {
      this._sendUnsubscribe(sym);
    }
  }

  /** @returns {StreamStatus} */
  getStatus() {
    return this._status;
  }

  /** @returns {string[]} */
  getSubscribedSymbols() {
    return Array.from(this._subscribedSymbols);
  }

  /** Cleanly shut down the stream */
  destroy() {
    this._destroyed = true;
    if (this._retryTimer) {
      clearTimeout(this._retryTimer);
      this._retryTimer = null;
    }
    if (this._ws) {
      this._ws.removeAllListeners();
      this._ws.terminate();
      this._ws = null;
    }
    this._setStatus("disconnected");
    this.removeAllListeners();
  }

  // ── Private Handlers ────────────────────────────────────────────────────────

  _onOpen() {
    console.log("[FinnhubStream] Connected to Finnhub WebSocket");
    this._retryCount = 0;
    this._setStatus("connected");

    // Re-subscribe to all tracked symbols
    for (const sym of this._subscribedSymbols) {
      this._sendSubscribe(sym);
    }
  }

  /** @param {WebSocket.RawData} rawData */
  _onMessage(rawData) {
    let parsed;
    try {
      parsed = JSON.parse(rawData.toString());
    } catch {
      return; // ignore malformed frames
    }

    if (parsed.type === "trade" && Array.isArray(parsed.data)) {
      for (const tick of parsed.data) {
        /**
         * Finnhub trade tick:
         *   s – symbol
         *   p – last price
         *   t – timestamp (ms)
         *   v – volume
         *   c – conditions array
         */
        this.emit("tick", {
          symbol: tick.s,
          price: tick.p,
          timestamp: tick.t,
          volume: tick.v,
          conditions: tick.c || [],
        });
      }
    } else if (parsed.type === "ping") {
      // Heartbeat — no action needed; ws library handles pong
    }
  }

  /** @param {Error} err */
  _onError(err) {
    console.error("[FinnhubStream] WebSocket error:", err.message);
    // 'close' event will follow; reconnect logic lives there
  }

  /** @param {number} code @param {Buffer} reason */
  _onClose(code, reason) {
    if (this._destroyed) return;

    const reasonStr = reason ? reason.toString() : "unknown";
    console.warn(`[FinnhubStream] Disconnected (code=${code}, reason=${reasonStr})`);

    this._ws = null;
    this._scheduleReconnect();
  }

  // ── Reconnect Logic ─────────────────────────────────────────────────────────

  _scheduleReconnect() {
    if (this._destroyed) return;
    if (this._retryCount >= MAX_RETRIES) {
      console.error("[FinnhubStream] Max retries reached. Giving up.");
      this._setStatus("disconnected");
      return;
    }

    const delay = Math.min(
      BASE_DELAY_MS * Math.pow(2, this._retryCount),
      MAX_DELAY_MS
    );

    this._retryCount++;
    this._setStatus("reconnecting");

    console.log(
      `[FinnhubStream] Reconnecting in ${delay}ms (attempt ${this._retryCount}/${MAX_RETRIES})`
    );

    this._retryTimer = setTimeout(() => {
      this._retryTimer = null;
      this.connect();
    }, delay);
  }

  // ── Internal Helpers ────────────────────────────────────────────────────────

  _sendSubscribe(symbol) {
    this._wsSend({ type: "subscribe", symbol });
  }

  _sendUnsubscribe(symbol) {
    this._wsSend({ type: "unsubscribe", symbol });
  }

  _wsSend(payload) {
    if (this._ws && this._ws.readyState === WebSocket.OPEN) {
      this._ws.send(JSON.stringify(payload));
    }
  }

  /** @param {StreamStatus} status */
  _setStatus(status) {
    if (this._status === status) return;
    this._status = status;
    this.emit("status", status);
  }
}

// ─── Singleton factory ────────────────────────────────────────────────────────

let _instance = null;

/**
 * Returns the singleton FinnhubStreamService.
 * @returns {FinnhubStreamService}
 */
function getFinnhubStream() {
  if (!_instance) {
    _instance = new FinnhubStreamService(process.env.FINNHUB_API_KEY);
  }
  return _instance;
}

module.exports = { getFinnhubStream, FinnhubStreamService };
