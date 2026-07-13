import { useEffect, useMemo, useState } from "react";
import type { NewsItem } from "../../shared/types";

type TickerStripProps = {
  items: NewsItem[];
  seconds: number;
};

export function TickerStrip({ items, seconds }: TickerStripProps) {
  const [index, setIndex] = useState(0);
  const active = useMemo(() => items[index % Math.max(items.length, 1)], [index, items]);

  useEffect(() => {
    if (!items.length) return;
    const interval = window.setInterval(() => setIndex((current) => current + 1), seconds * 1000);
    return () => window.clearInterval(interval);
  }, [items.length, seconds]);

  return (
    <div className="ticker-strip" aria-live="polite">
      <span className="ticker-strip__source">{active?.source ?? "WIRE"}</span>
      <span className="ticker-strip__title">{active?.title ?? "NO HEADLINES AVAILABLE"}</span>
    </div>
  );
}
