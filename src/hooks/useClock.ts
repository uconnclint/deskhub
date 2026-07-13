import { useEffect, useMemo, useState } from "react";

export function useClock(timeZone?: string) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  return useMemo(() => {
    const clock = new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone
    }).formatToParts(now);

    const hour = clock.find((part) => part.type === "hour")?.value ?? "00";
    const minute = clock.find((part) => part.type === "minute")?.value ?? "00";
    const second = clock.find((part) => part.type === "second")?.value ?? "00";
    const date = new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "2-digit",
      timeZone
    })
      .format(now)
      .toUpperCase();

    return { hour, minute, second, date };
  }, [now, timeZone]);
}
