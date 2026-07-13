import type { DashboardPayload, DashboardSettings, GoogleStatusPayload } from "../shared/types";

export async function getDashboard() {
  return getJson<DashboardPayload>("/api/dashboard");
}

export async function getSettings() {
  return getJson<DashboardSettings>("/api/settings");
}

export async function putSettings(settings: DashboardSettings) {
  const response = await fetch("/api/settings", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(settings)
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return (await response.json()) as DashboardSettings;
}

export async function getGoogleStatus() {
  return getJson<GoogleStatusPayload>("/api/google/status");
}

async function getJson<T>(url: string) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(await response.text());
  }
  return (await response.json()) as T;
}
