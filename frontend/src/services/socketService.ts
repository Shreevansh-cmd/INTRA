import { io, Socket } from "socket.io-client";

// ─── Types ────────────────────────────────────────────────────────────────────

export type StreamStatus =
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected";

export interface QuoteUpdatePayload {
  symbol: string;
  price: number;
  timestamp: number;
  volume: number;
  change: number;
  changePercent: number;
}

// ─── Socket Events (typed) ────────────────────────────────────────────────────

export interface ServerToClientEvents {
  "quote:update": (payload: QuoteUpdatePayload) => void;
  "quote:snapshot": (payload: QuoteUpdatePayload[]) => void;
  "stream:status": (data: { status: StreamStatus }) => void;
}

export interface ClientToServerEvents {
  "subscribe:symbol": (symbol: string) => void;
  "unsubscribe:symbol": (symbol: string) => void;
}

export type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

// ─── Singleton ────────────────────────────────────────────────────────────────

const BACKEND_URL = "http://localhost:5000";

let _socket: TypedSocket | null = null;

/**
 * Returns the singleton Socket.IO client instance.
 * Creates it on first call (lazy init).
 */
export function getSocket(): TypedSocket {
  if (!_socket) {
    _socket = io(BACKEND_URL, {
      transports: ["websocket"],
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 30000,
      reconnectionAttempts: Infinity,
    }) as TypedSocket;

    _socket.on("connect", () => {
      console.log("[SocketService] Connected:", _socket?.id);
    });

    _socket.on("disconnect", (reason) => {
      console.warn("[SocketService] Disconnected:", reason);
    });

    _socket.on("connect_error", (err) => {
      console.error("[SocketService] Connection error:", err.message);
    });
  }

  return _socket;
}

/**
 * Disconnects and destroys the singleton socket.
 * Call on app unmount or during hot-reloads in dev.
 */
export function destroySocket(): void {
  if (_socket) {
    _socket.removeAllListeners();
    _socket.disconnect();
    _socket = null;
  }
}
