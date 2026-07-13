import type { ReactNode } from "react";

type DepartureBoardProps = {
  title: string;
  marker?: string;
  children: ReactNode;
};

export function DepartureBoard({ title, marker, children }: DepartureBoardProps) {
  return (
    <section className="departure-board">
      <header className="departure-board__header">
        <span>{title}</span>
        {marker ? <span>{marker}</span> : null}
      </header>
      <div className="departure-board__body">{children}</div>
    </section>
  );
}
