import { useCallback, useEffect, useState } from "react";
import type { DashboardPayload } from "../../shared/types";
import { getDashboard } from "../api";

type DashboardState = {
  data: DashboardPayload | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

export function useDashboardData(): DashboardState {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const payload = await getDashboard();
      setData(payload);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Dashboard unavailable");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const seconds = data?.settings.dashboard.refreshSeconds ?? 300;
    const interval = window.setInterval(() => void refresh(), seconds * 1000);
    return () => window.clearInterval(interval);
  }, [data?.settings.dashboard.refreshSeconds, refresh]);

  return { data, loading, error, refresh };
}
