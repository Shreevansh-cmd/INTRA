import { useEffect, useState } from "react";
import { getQuote, MarketQuote } from "@/services/marketApi";

interface Props {
  symbol: string;
  name: string;
}

export default function LiveStockCard({
  symbol,
  name,
}: Props) {

  const [quote, setQuote] = useState<MarketQuote | null>(null);

  useEffect(() => {

    getQuote(symbol)
      .then((data) => {
        setQuote(data);
      })
      .catch((error) => {
        console.error(error);
      });

  }, [symbol]);

  if (!quote) {
    return (
      <div className="p-6 rounded-2xl border border-white/10 bg-zinc-900">
        Loading...
      </div>
    );
  }

  const positive = quote.d >= 0;

  return (
    <div className="p-6 rounded-2xl border border-white/10 bg-zinc-900">

      <div className="flex items-center justify-between">

        <div>
          <h2 className="text-xl font-semibold text-white">
            {symbol}
          </h2>

          <p className="text-sm text-zinc-400">
            {name}
          </p>
        </div>

        <div
          className={`text-sm px-3 py-1 rounded-full ${
            positive
              ? "bg-emerald-500/10 text-emerald-400"
              : "bg-red-500/10 text-red-400"
          }`}
        >
          {positive ? "BUY" : "SELL"}
        </div>

      </div>

      <div className="mt-6">

        <div className="text-4xl font-bold text-white">
          ${quote.c}
        </div>

        <div
          className={`mt-2 text-sm ${
            positive
              ? "text-emerald-400"
              : "text-red-400"
          }`}
        >
          {quote.d} ({quote.dp}%)
        </div>

      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 text-sm">

        <div>
          <p className="text-zinc-500">High</p>
          <p className="text-white">${quote.h}</p>
        </div>

        <div>
          <p className="text-zinc-500">Low</p>
          <p className="text-white">${quote.l}</p>
        </div>

      </div>

    </div>
  );
}