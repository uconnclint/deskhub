import { useEffect, useState } from "react";
import { Home, RefreshCw, Save, Volume2, VolumeX } from "lucide-react";
import type { DashboardSettings, GoogleStatusPayload } from "../../shared/types";
import { getGoogleStatus, getSettings, putSettings } from "../api";

function parseJsonField<T>(value: string, label: string): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    throw new Error(`${label} must be valid JSON`);
  }
}

export function SettingsPage() {
  const [settings, setSettings] = useState<DashboardSettings | null>(null);
  const [google, setGoogle] = useState<GoogleStatusPayload | null>(null);
  const [teamsText, setTeamsText] = useState("[]");
  const [feedsText, setFeedsText] = useState("[]");
  const [message, setMessage] = useState("LOADING");

  async function load() {
    setMessage("LOADING");
    const [settingsPayload, googlePayload] = await Promise.all([getSettings(), getGoogleStatus()]);
    setSettings(settingsPayload);
    setGoogle(googlePayload);
    setTeamsText(JSON.stringify(settingsPayload.sports.teams, null, 2));
    setFeedsText(JSON.stringify(settingsPayload.news.feeds, null, 2));
    setMessage("READY");
  }

  useEffect(() => {
    void load().catch((error) => setMessage(error instanceof Error ? error.message : "LOAD FAILED"));
  }, []);

  async function save() {
    if (!settings) return;
    setMessage("SAVING");
    try {
      const nextSettings: DashboardSettings = {
        ...settings,
        sports: {
          ...settings.sports,
          teams: parseJsonField(teamsText, "Sports teams")
        },
        news: {
          ...settings.news,
          feeds: parseJsonField(feedsText, "News feeds")
        }
      };
      const saved = await putSettings(nextSettings);
      setSettings(saved);
      setMessage("SAVED");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "SAVE FAILED");
    }
  }

  function updateSettings(recipe: (current: DashboardSettings) => DashboardSettings) {
    setSettings((current) => (current ? recipe(current) : current));
  }

  if (!settings) {
    return (
      <main className="app-shell settings-shell">
        <div className="settings-frame">
          <p className="settings-status">LOADING SETTINGS</p>
        </div>
      </main>
    );
  }

  return (
    <main className="app-shell settings-shell">
      <div className="settings-frame">
        <header className="settings-header">
          <div>
            <span className="settings-kicker">DESKHUB CONTROL</span>
            <h1>SETTINGS</h1>
          </div>
          <div className="settings-actions">
            <button className="icon-button" type="button" onClick={() => void load()} aria-label="Reload settings">
              <RefreshCw size={26} />
            </button>
            <button className="icon-button" type="button" onClick={() => void save()} aria-label="Save settings">
              <Save size={26} />
            </button>
            <a className="icon-button" href="/" aria-label="Return home">
              <Home size={26} />
            </a>
          </div>
        </header>

        <div className="settings-grid">
          <section className="settings-panel">
            <h2>DISPLAY</h2>
            <label>
              <span>BRIGHTNESS</span>
              <input
                type="range"
                min="10"
                max="100"
                value={settings.display.brightness}
                onChange={(event) =>
                  updateSettings((current) => ({
                    ...current,
                    display: { ...current.display, brightness: Number(event.target.value) }
                  }))
                }
              />
            </label>
            <div className="toggle-row">
              <button
                className="settings-toggle"
                type="button"
                aria-pressed={settings.display.soundEnabled}
                onClick={() =>
                  updateSettings((current) => ({
                    ...current,
                    display: { ...current.display, soundEnabled: !current.display.soundEnabled }
                  }))
                }
              >
                {settings.display.soundEnabled ? <Volume2 size={24} /> : <VolumeX size={24} />}
                <span>{settings.display.soundEnabled ? "SOUND ON" : "SOUND MUTED"}</span>
              </button>
              <label className="checkbox-line">
                <input
                  type="checkbox"
                  checked={settings.display.reduceMotion}
                  onChange={(event) =>
                    updateSettings((current) => ({
                      ...current,
                      display: { ...current.display, reduceMotion: event.target.checked }
                    }))
                  }
                />
                <span>REDUCE MOTION</span>
              </label>
            </div>
          </section>

          <section className="settings-panel">
            <h2>LOCATION</h2>
            <label>
              <span>LABEL</span>
              <input
                value={settings.location.label}
                onChange={(event) =>
                  updateSettings((current) => ({
                    ...current,
                    location: { ...current.location, label: event.target.value }
                  }))
                }
              />
            </label>
            <div className="field-pair">
              <label>
                <span>LATITUDE</span>
                <input
                  type="number"
                  step="0.0001"
                  value={settings.location.latitude}
                  onChange={(event) =>
                    updateSettings((current) => ({
                      ...current,
                      location: { ...current.location, latitude: Number(event.target.value) }
                    }))
                  }
                />
              </label>
              <label>
                <span>LONGITUDE</span>
                <input
                  type="number"
                  step="0.0001"
                  value={settings.location.longitude}
                  onChange={(event) =>
                    updateSettings((current) => ({
                      ...current,
                      location: { ...current.location, longitude: Number(event.target.value) }
                    }))
                  }
                />
              </label>
            </div>
            <label>
              <span>TIMEZONE</span>
              <input
                value={settings.location.timezone}
                onChange={(event) =>
                  updateSettings((current) => ({
                    ...current,
                    location: { ...current.location, timezone: event.target.value }
                  }))
                }
              />
            </label>
            <label>
              <span>TEMP UNIT</span>
              <select
                value={settings.location.temperatureUnit}
                onChange={(event) =>
                  updateSettings((current) => ({
                    ...current,
                    location: {
                      ...current.location,
                      temperatureUnit: event.target.value as DashboardSettings["location"]["temperatureUnit"]
                    }
                  }))
                }
              >
                <option value="fahrenheit">FAHRENHEIT</option>
                <option value="celsius">CELSIUS</option>
              </select>
            </label>
          </section>

          <section className="settings-panel">
            <h2>GOOGLE</h2>
            <SplitStatus label="CONFIG" value={google?.configured ? "READY" : "MISSING"} />
            <SplitStatus label="AUTH" value={google?.connected ? "CONNECTED" : "STANDBY"} />
            <label>
              <span>DRIVE FOLDER ID</span>
              <input
                value={settings.google.driveFolderId}
                onChange={(event) =>
                  updateSettings((current) => ({
                    ...current,
                    google: { ...current.google, driveFolderId: event.target.value }
                  }))
                }
              />
            </label>
            <label>
              <span>CALENDAR IDS</span>
              <input
                value={settings.google.calendarIds.join(",")}
                onChange={(event) =>
                  updateSettings((current) => ({
                    ...current,
                    google: {
                      ...current.google,
                      calendarIds: event.target.value
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean)
                    }
                  }))
                }
              />
            </label>
            <a className={`settings-link ${google?.configured ? "" : "is-disabled"}`} href="/auth/google">
              CONNECT GOOGLE
            </a>
          </section>

          <section className="settings-panel">
            <h2>TIMING</h2>
            <div className="field-pair">
              <label>
                <span>PHOTO SEC</span>
                <input
                  type="number"
                  min="5"
                  max="300"
                  value={settings.dashboard.photoSeconds}
                  onChange={(event) =>
                    updateSettings((current) => ({
                      ...current,
                      dashboard: { ...current.dashboard, photoSeconds: Number(event.target.value) }
                    }))
                  }
                />
              </label>
              <label>
                <span>WIRE SEC</span>
                <input
                  type="number"
                  min="5"
                  max="120"
                  value={settings.dashboard.headlineSeconds}
                  onChange={(event) =>
                    updateSettings((current) => ({
                      ...current,
                      dashboard: { ...current.dashboard, headlineSeconds: Number(event.target.value) }
                    }))
                  }
                />
              </label>
            </div>
            <label>
              <span>REFRESH SEC</span>
              <input
                type="number"
                min="30"
                max="3600"
                value={settings.dashboard.refreshSeconds}
                onChange={(event) =>
                  updateSettings((current) => ({
                    ...current,
                    dashboard: { ...current.dashboard, refreshSeconds: Number(event.target.value) }
                  }))
                }
              />
            </label>
          </section>

          <section className="settings-panel settings-panel--wide">
            <h2>SPORTS TEAMS</h2>
            <textarea value={teamsText} onChange={(event) => setTeamsText(event.target.value)} spellCheck={false} />
          </section>

          <section className="settings-panel settings-panel--wide">
            <h2>NEWS FEEDS</h2>
            <textarea value={feedsText} onChange={(event) => setFeedsText(event.target.value)} spellCheck={false} />
          </section>
        </div>

        <footer className="settings-footer">
          <span>{message}</span>
          <span>CONFIG FILE: data/settings.json</span>
        </footer>
      </div>
    </main>
  );
}

function SplitStatus({ label, value }: { label: string; value: string }) {
  return (
    <div className="split-status">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
