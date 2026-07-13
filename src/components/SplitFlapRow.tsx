import { useEffect, useState } from "react";

type SplitFlapRowProps = {
  label: string;
  value: string;
  status?: string;
  accent?: "amber" | "teal" | "cream";
  onClick?: () => void;
};

export function SplitFlapRow({ label, value, status, accent = "cream", onClick }: SplitFlapRowProps) {
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    setPulse(true);
    const timeout = window.setTimeout(() => setPulse(false), 460);
    return () => window.clearTimeout(timeout);
  }, [value, status]);

  const content = (
    <>
      <span className="split-row__label">{label}</span>
      <span className={`split-row__value ${pulse ? "is-updating" : ""}`}>{value}</span>
      {status ? <span className={`split-row__status split-row__status--${accent}`}>{status}</span> : null}
    </>
  );

  if (onClick) {
    return (
      <button className="split-row split-row--button" type="button" onClick={onClick}>
        {content}
      </button>
    );
  }

  return <div className="split-row">{content}</div>;
}
