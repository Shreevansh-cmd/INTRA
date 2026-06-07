import { useState, useEffect, useRef, useCallback } from "react";
import { useSocket, QuoteUpdatePayload } from "@/context/SocketContext";
import { MarketQuote } from "@/services/marketApi";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Merges a live tick payload into the existing MarketQuote map.
 * Preserves all fields that the REST snapshot provided (h, l, o, pc)
 * and overlays the streaming price + delta.
 */
function mergeTickIntoQuote(
  existing: MarketQuote | undefined,
  tick: QuoteUpdatePayload
): MarketQuote {
  return {
    // Preserve REST fields if they exist
    h: existing?.h,
    l: existing?.l,
    o: existing?.o,
    pc: existing?.pc,
    // Overlay live fields
    symbol: tick.symbol,
    c: tick.price,
    d: tick.change,
    dp: tick.changePercent,
    t: tick.timestamp,
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

interface UseRealtimeQuotesResult {
  /** Live quotes keyed by symbol — same shape as MarketContext.quotes */
  realtimeQuotes: Map<string, MarketQuote>;
  /** True when at least one live tick has been received */
  isStreaming: boolean;
  /** Count of ticks received since mount (useful for debug badges) */
  tickCount: number;
}

/**
 * Subscribes to `quote:update` and `quote:snapshot` Socket.IO events
 * and maintains an up-to-date Map of live market quotes.
 *
 * Designed to be consumed by MarketContext as the primary data source
 * when the WebSocket stream is healthy.
 */
export function useRealtimeQuotes(): UseRealtimeQuotesResult {
  const { socket, isConnected } = useSocket();

  const [realtimeQuotes, setRealtimeQuotes] = useState<Map<string, MarketQuote>>(
    new Map()
  );
  const [isStreaming, setIsStreaming] = useState(false);
  const [tickCount, setTickCount] = useState(0);

  // Keep a ref to the latest map so event handlers always close over the
  // current version without stale-closure issues
  const quotesRef = useRef<Map<string, MarketQuote>>(new Map());

  const handleSnapshot = useCallback((snapshots: QuoteUpdatePayload[]) => {
    const next = new Map(quotesRef.current);
    for (const tick of snapshots) {
      const merged = mergeTickIntoQuote(next.get(tick.symbol), tick);
      next.set(tick.symbol, merged);
    }
    quotesRef.current = next;
    setRealtimeQuotes(new Map(next));
    setIsStreaming(true);
  }, []);

  const handleTick = useCallback((tick: QuoteUpdatePayload) => {
    const next = new Map(quotesRef.current);
    const merged = mergeTickIntoQuote(next.get(tick.symbol), tick);
    next.set(tick.symbol, merged);
    quotesRef.current = next;

    setRealtimeQuotes(new Map(next));
    setIsStreaming(true);
    setTickCount((c) => c + 1);
  }, []);

  useEffect(() => {
    if (!socket) return;

    socket.on("quote:snapshot", handleSnapshot);
    socket.on("quote:update", handleTick);

    return () => {
      socket.off("quote:snapshot", handleSnapshot);
      socket.off("quote:update", handleTick);
    };
  }, [socket, handleSnapshot, handleTick]);

  // Reset streaming flag when socket disconnects
  useEffect(() => {
    if (!isConnected) {
      setIsStreaming(false);
    }
  }, [isConnected]);

  return { realtimeQuotes, isStreaming, tickCount };
}
