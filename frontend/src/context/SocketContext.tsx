import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  ReactNode,
} from "react";
import {
  getSocket,
  destroySocket,
  StreamStatus,
  QuoteUpdatePayload,
  TypedSocket,
} from "@/services/socketService";

// ─── Context Shape ────────────────────────────────────────────────────────────

interface SocketContextType {
  /** Is the socket currently connected to the backend? */
  isConnected: boolean;
  /** Current Finnhub stream status reported by the backend */
  streamStatus: StreamStatus;
  /** The raw typed socket (for hooks that need direct event access) */
  socket: TypedSocket | null;
  /**
   * Subscribe to a specific symbol's live feed.
   * The backend will start forwarding ticks for this symbol.
   */
  subscribeSymbol: (symbol: string) => void;
  /** Unsubscribe from a symbol's live feed */
  unsubscribeSymbol: (symbol: string) => void;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const SocketContext = createContext<SocketContextType | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function SocketProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [streamStatus, setStreamStatus] = useState<StreamStatus>("disconnected");
  const socketRef = useRef<TypedSocket | null>(null);

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;

    // Sync initial connection state (socket may already be connected)
    setIsConnected(socket.connected);

    // ── Lifecycle events ────────────────────────────────────────────────────

    const handleConnect = () => {
      setIsConnected(true);
    };

    const handleDisconnect = () => {
      setIsConnected(false);
      setStreamStatus("disconnected");
    };

    const handleStreamStatus = ({ status }: { status: StreamStatus }) => {
      setStreamStatus(status);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("stream:status", handleStreamStatus);

    // Ensure connection is active
    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("stream:status", handleStreamStatus);

      // Only destroy on full app teardown (not hot-reload in dev)
      // destroySocket() is intentionally omitted here to survive StrictMode double-mount
    };
  }, []);

  const subscribeSymbol = (symbol: string) => {
    socketRef.current?.emit("subscribe:symbol", symbol.toUpperCase());
  };

  const unsubscribeSymbol = (symbol: string) => {
    socketRef.current?.emit("unsubscribe:symbol", symbol.toUpperCase());
  };

  const value: SocketContextType = {
    isConnected,
    streamStatus,
    socket: socketRef.current,
    subscribeSymbol,
    unsubscribeSymbol,
  };

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useSocket(): SocketContextType {
  const ctx = useContext(SocketContext);
  if (ctx === undefined) {
    throw new Error("useSocket must be used within SocketProvider");
  }
  return ctx;
}

// Re-export types so consumers don't need to import from socketService
export type { StreamStatus, QuoteUpdatePayload };
