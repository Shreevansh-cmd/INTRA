import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  ReactNode,
} from "react";
import { getQuotes, MarketQuote } from "@/services/marketApi";
import { useRealtimeQuotes } from "@/hooks/useRealtimeQuotes";
import { useSocket, StreamStatus } from "@/context/SocketContext";

// ─── Context Shape ────────────────────────────────────────────────────────────

interface MarketContextType {
  quotes: MarketQuote[];
  loading: boolean;
  error: string | null;
  lastUpdated: number | null;
  /** True when live WebSocket data is flowing */
  isStreaming: boolean;
  /** Current Finnhub stream health */
  streamStatus: StreamStatus;
}

const MarketContext = createContext<MarketContextType | undefined>(undefined);

// ─── Constants ────────────────────────────────────────────────────────────────

/** REST polling interval — only fires when WS stream is not active */
const POLL_INTERVAL_MS = 10_000;

/** Idle timeout: if no tick arrives within this window, assume stream is stale */
const STREAM_STALE_TIMEOUT_MS = 30_000;

// ─── Provider ─────────────────────────────────────────────────────────────────

export function MarketProvider({ children }: { children: ReactNode }) {
  const { isConnected, streamStatus } = useSocket();
  const { realtimeQuotes, isStreaming, tickCount } = useRealtimeQuotes();

  const [polledQuotes, setPolledQuotes] = useState<MarketQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  // Track whether we should rely on WS or fall back to polling
  const [streamActive, setStreamActive] = useState(false);

  // Stale-stream detection
  const staleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Stale-stream watchdog ───────────────────────────────────────────────────

  useEffect(() => {
    if (tickCount === 0) return;

    // Reset stale timer on every new tick
    if (staleTimerRef.current) clearTimeout(staleTimerRef.current);

    setStreamActive(true);
    setLastUpdated(Date.now());

    staleTimerRef.current = setTimeout(() => {
      setStreamActive(false);
    }, STREAM_STALE_TIMEOUT_MS);

    return () => {
      if (staleTimerRef.current) clearTimeout(staleTimerRef.current);
    };
  }, [tickCount]);

  // Clear streamActive on socket disconnect
  useEffect(() => {
    if (!isConnected) {
      setStreamActive(false);
    }
  }, [isConnected]);

  // ── REST polling fallback ───────────────────────────────────────────────────

  const fetchMarketData = async () => {
    try {
      setLoading(true);
      const data = await getQuotes();
      setPolledQuotes(data);
      setError(null);
      setLastUpdated(Date.now());
    } catch (err) {
      console.error("[MarketContext] REST fetch failed:", err);
      setError("Unable to load market data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Always do an initial REST fetch for full quote data (h, l, o, pc)
    // which the WebSocket tick does not include
    fetchMarketData();
  }, []);

  useEffect(() => {
    // Only poll when stream is not healthy
    if (streamActive) return;

    const interval = setInterval(fetchMarketData, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [streamActive]);

  // ── Merged quotes ──────────────────────────────────────────────────────────

  /**
   * When the stream is active, overlay WS prices onto the REST snapshot
   * (which carries h/l/o/pc). When stream is down, use REST data only.
   */
  const quotes: MarketQuote[] = streamActive
    ? polledQuotes.map((restQuote) => {
        const live = realtimeQuotes.get(restQuote.symbol);
        if (!live) return restQuote;
        return {
          ...restQuote,
          c: live.c,
          d: live.d,
          dp: live.dp,
          t: live.t,
        };
      })
    : polledQuotes;

  // Also surface any symbols from realtime that aren't in the REST set
  // (e.g., dynamically subscribed symbols)
  const realtimeOnly: MarketQuote[] = [];
  for (const [sym, liveQ] of realtimeQuotes) {
    if (!polledQuotes.find((q) => q.symbol === sym)) {
      realtimeOnly.push(liveQ);
    }
  }

  const mergedQuotes = [...quotes, ...realtimeOnly];

  // ── Context value ───────────────────────────────────────────────────────────

  const value: MarketContextType = {
    quotes: mergedQuotes,
    loading: loading && mergedQuotes.length === 0,
    error,
    lastUpdated,
    isStreaming: streamActive,
    streamStatus,
  };

  return (
    <MarketContext.Provider value={value}>{children}</MarketContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useMarket(): MarketContextType {
  const context = useContext(MarketContext);
  if (context === undefined) {
    throw new Error("useMarket must be used within MarketProvider");
  }
  return context;
}
