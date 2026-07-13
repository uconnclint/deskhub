import { useEffect, useState } from "react";

type FlipTileProps = {
  value: string;
  label?: string;
  size?: "large" | "medium" | "small";
};

export function FlipTile({ value, label, size = "medium" }: FlipTileProps) {
  const [previous, setPrevious] = useState(value);
  const [flipping, setFlipping] = useState(false);

  useEffect(() => {
    if (value === previous) return;
    setFlipping(true);
    const timeout = window.setTimeout(() => {
      setPrevious(value);
      setFlipping(false);
    }, 430);
    return () => window.clearTimeout(timeout);
  }, [previous, value]);

  return (
    <span className={`flip-tile flip-tile--${size} ${flipping ? "is-flipping" : ""}`} aria-label={label}>
      <span className="flip-tile__half flip-tile__half--top" aria-hidden="true" />
      <span className="flip-tile__half flip-tile__half--bottom" aria-hidden="true" />
      <span className="flip-tile__value">{flipping ? previous : value}</span>
      <span className="flip-tile__value flip-tile__value--next" aria-hidden="true">
        {value}
      </span>
    </span>
  );
}
