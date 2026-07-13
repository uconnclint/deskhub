import { google } from "googleapis";
import type { CalendarEvent, CalendarPayload, DashboardSettings } from "../../shared/types.js";
import { getAuthorizedGoogleClient } from "../google.js";

function extractEventTime(value?: string | null, date?: string | null) {
  if (value) return value;
  if (date) return `${date}T00:00:00`;
  return new Date().toISOString();
}

export async function getCalendar(settings: DashboardSettings): Promise<CalendarPayload> {
  const auth = await getAuthorizedGoogleClient();
  if (!auth) {
    return {
      ok: false,
      connected: false,
      message: "Google Calendar is not connected",
      updatedAt: new Date().toISOString(),
      events: []
    };
  }

  const calendar = google.calendar({ version: "v3", auth });
  const events: CalendarEvent[] = [];
  const failures: string[] = [];

  await Promise.all(
    settings.google.calendarIds.map(async (calendarId) => {
      try {
        const response = await calendar.events.list({
          calendarId,
          maxResults: 8,
          orderBy: "startTime",
          singleEvents: true,
          timeMin: new Date().toISOString()
        });

        for (const item of response.data.items ?? []) {
          events.push({
            id: item.id ?? `${calendarId}-${events.length}`,
            calendarId,
            title: item.summary ?? "Untitled",
            startsAt: extractEventTime(item.start?.dateTime, item.start?.date),
            endsAt: item.end?.dateTime ?? item.end?.date ?? undefined,
            location: item.location ?? undefined
          });
        }
      } catch (error) {
        failures.push(`${calendarId}: ${error instanceof Error ? error.message : "calendar unavailable"}`);
      }
    })
  );

  events.sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));

  return {
    ok: failures.length === 0,
    connected: true,
    message: failures.length ? failures.join("; ") : undefined,
    updatedAt: new Date().toISOString(),
    events: events.slice(0, 8)
  };
}
