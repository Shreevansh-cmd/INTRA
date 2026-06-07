import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMarket } from "@/context/MarketContext";
import type { StreamStatus } from "@/context/SocketContext";

// ─── Status Config ────────────────────────────────────────────────────────────

interface StatusConfig {
  label: string;
  dotClass: string;
  textClass: string;
  bgClass: string;
  pulse: boolean;
}

const STATUS_MAP: Record<StreamStatus | "streaming", StatusConfig> = {
  streaming: {
    label: "LIVE",
    dotClass: "bg-emerald-400",
    textClass: "text-emerald-400",
    bgClass: "bg-emerald-400/10 border-emerald-400/20",
    pulse: true,
  },
  connected: {
    label: "CONNECTED",
    dotClass: "bg-emerald-500",
    textClass: "text-emerald-500",
    bgClass: "bg-emerald-500/10 border-emerald-500/20",
    pulse: false,
  },
  connecting: {
    label: "CONNECTING",
    dotClass: "bg-amber-400",
    textClass: "text-amber-400",
    bgClass: "bg-amber-400/10 border-amber-400/20",
    pulse: true,
  },
  reconnecting: {
    label: "RECONNECTING",
    dotClass: "bg-amber-400",
    textClass: "text-amber-400",
    bgClass: "bg-amber-400/10 border-amber-400/20",
    pulse: true,
  },
  disconnected: {
    label: "POLLING",
    dotClass: "bg-zinc-500",
    textClass: "text-zinc-400",
    bgClass: "bg-zinc-800/60 border-zinc-700/50",
    pulse: false,
  },
};

// ─── Component ────────────────────────────────────────────────────────────────

interface StreamStatusBadgeProps {
  /** Whether to show the detailed status label */
  showLabel?: boolean;
  className?: string;
}

export default function StreamStatusBadge({
  showLabel = true,
  className = "",
}: StreamStatusBadgeProps) {
  const { isStreaming, streamStatus } = useMarket();

  // Resolve which display config to use
  const key: StreamStatus | "streaming" = isStreaming ? "streaming" : streamStatus;
  const config = STATUS_MAP[key] ?? STATUS_MAP.disconnected;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={key}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.2 }}
        className={`
          inline-flex items-center gap-1.5 px-2.5 py-1
          rounded-full border text-[10px] font-semibold tracking-widest uppercase
          ${config.bgClass} ${config.textClass} ${className}
        `}
        title={`Stream status: ${key}`}
      >
        {/* Status dot */}
        <span className="relative flex h-1.5 w-1.5">
          {config.pulse && (
            <span
              className={`
                absolute inline-flex h-full w-full rounded-full opacity-75
                animate-ping ${config.dotClass}
              `}
            />
          )}
          <span
            className={`relative inline-flex h-1.5 w-1.5 rounded-full ${config.dotClass}`}
          />
        </span>

        {/* Label */}
        {showLabel && <span>{config.label}</span>}
      </motion.div>
    </AnimatePresence>
  );
}
