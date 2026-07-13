// @vitest-environment node
import { describe, expect, it } from "vitest";
import type { DashboardSettings } from "../../shared/types.js";
import { getCalendar } from "./calendar.js";
import { getNews } from "./news.js";
import { getPhotos } from "./photos.js";
import { getSports } from "./sports.js";
import { getWeather } from "./weather.js";

const settings: DashboardSettings = {
  display: {
    theme: "grand-central",
    soundEnabled: false,
    reduceMotion: false,
    brightness: 85
  },
  location: {
    label: "Test Yard",
    latitude: 40.7,
    longitude: -74,
    timezone: "America/New_York",
    temperatureUnit: "fahrenheit"
  },
  sports: {
    teams: [
      {
        label: "Yankees",
        provider: "thesportsdb",
        league: "MLB",
        teamId: "135260"
      }
    ]
  },
  news: {
    feeds: [{ label: "Wire", url: "https://example.com/feed.xml" }],
    maxItems: 2
  },
  google: {
    calendarIds: ["primary"],
    driveFolderId: "folder-1",
    photoRefreshMinutes: 60
  },
  dashboard: {
    photoSeconds: 18,
    headlineSeconds: 9,
    refreshSeconds: 300
  }
};

describe("public adapters", () => {
  it("maps Open-Meteo weather into the dashboard payload", async () => {
    const fetcher: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          current: {
            temperature_2m: 71.4,
            relative_humidity_2m: 52,
            weather_code: 2,
            wind_speed_10m: 9.2
          }
        }),
        { status: 200 }
      );

    const payload = await getWeather(settings, fetcher);

    expect(payload.ok).toBe(true);
    expect(payload.temperature).toBe(71);
    expect(payload.condition).toBe("Partly Cloudy");
    expect(payload.windMph).toBe(9);
  });

  it("sorts RSS items by publish date and limits the result", async () => {
    const parser = {
      parseURL: async () => ({
        items: [
          { title: "Older", link: "https://example.com/old", isoDate: "2026-01-01T10:00:00Z" },
          { title: "Newer", link: "https://example.com/new", isoDate: "2026-01-02T10:00:00Z" },
          { title: "Newest", link: "https://example.com/latest", isoDate: "2026-01-03T10:00:00Z" }
        ]
      })
    };

    const payload = await getNews(settings, parser);

    expect(payload.ok).toBe(true);
    expect(payload.items.map((item) => item.title)).toEqual(["Newest", "Newer"]);
  });

  it("returns a best-effort sports row from TheSportsDB-style responses", async () => {
    const fetcher: typeof fetch = async (input) => {
      const url = String(input);
      const body = url.includes("eventsnext")
        ? {
            events: [
              {
                idEvent: "event-1",
                strHomeTeam: "Yankees",
                strAwayTeam: "Mets",
                strStatus: "Scheduled",
                strTimestamp: "2026-05-17T23:05:00Z"
              }
            ]
          }
        : { results: [] };
      return new Response(JSON.stringify(body), { status: 200 });
    };

    const payload = await getSports(settings, fetcher);

    expect(payload.ok).toBe(true);
    expect(payload.items[0]).toMatchObject({
      team: "Yankees",
      opponent: "Mets",
      status: "Scheduled"
    });
  });
});

describe("Google adapters", () => {
  it("fails softly when Google Calendar is not connected", async () => {
    const payload = await getCalendar(settings);

    expect(payload.connected).toBe(false);
    expect(payload.events).toEqual([]);
  });

  it("fails softly when Google Drive is not connected", async () => {
    const payload = await getPhotos(settings);

    expect(payload.connected).toBe(false);
    expect(payload.photos).toEqual([]);
  });
});
