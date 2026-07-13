import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CloudSun, Image, RefreshCw, Settings, Trophy } from "lucide-react";
import type { CalendarEvent, DashboardPayload, NewsItem, PhotoItem, SportsItem } from "../../shared/types";
import { DepartureBoard } from "../components/DepartureBoard";
import { ExpandedPanel } from "../components/ExpandedPanel";
import { FlipTile } from "../components/FlipTile";
import { SplitFlapRow } from "../components/SplitFlapRow";
import { TickerStrip } from "../components/TickerStrip";
import { useClock } from "../hooks/useClock";
import { useDashboardData } from "../hooks/useDashboardData";

type PanelName = "weather" | "sports" | "calendar" | "news" | "photos" | null;

function formatTime(value?: string, timeZone?: string) {
  if (!value) return "TBD";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "TBD";
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone
  })
    .format(date)
    .toUpperCase();
}

function formatDate(value?: string, timeZone?: string) {
  if (!value) return "TBD";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "TBD";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    timeZone
  })
    .format(date)
    .toUpperCase();
}

function ClockBoard({ payload }: { payload: DashboardPayload | null }) {
  const clock = useClock(payload?.settings.location.timezone);
  const [h1, h2] = clock.hour.padStart(2, "0").slice(-2);
  const [m1, m2] = clock.minute.padStart(2, "0").slice(-2);
  const [s1, s2] = clock.second.padStart(2, "0").slice(-2);

  return (
    <section className="clock-board" aria-label="Clock">
      <div className="clock-board__plate">
        <span>DESKHUB</span>
        <span>TRACK 05</span>
      </div>
      <div className="flip-clock">
        {[h1, h2].map((digit, index) => (
          <FlipTile key={`h-${index}`} value={digit} size="large" label={`Hour ${index + 1}`} />
        ))}
        <span className="flip-clock__colon">:</span>
        {[m1, m2].map((digit, index) => (
          <FlipTile key={`m-${index}`} value={digit} size="large" label={`Minute ${index + 1}`} />
        ))}
      </div>
      <div className="seconds-board">
        <FlipTile value={s1} size="small" label="Second tens" />
        <FlipTile value={s2} size="small" label="Second ones" />
      </div>
      <SplitFlapRow label="DATE" value={clock.date} status={payload?.settings.location.label ?? "LOCAL"} accent="amber" />
    </section>
  );
}

function PhotoBoard({
  photos,
  seconds,
  onOpen
}: {
  photos: PhotoItem[];
  seconds: number;
  onOpen: () => void;
}) {
  const [index, setIndex] = useState(0);
  const active = photos[index % Math.max(photos.length, 1)];

  useEffect(() => {
    if (photos.length < 2) return;
    const interval = window.setInterval(() => setIndex((current) => current + 1), seconds * 1000);
    return () => window.clearInterval(interval);
  }, [photos.length, seconds]);

  return (
    <button className="photo-board" type="button" onClick={onOpen}>
      {active ? (
        <img src={active.imageUrl} alt={active.title} />
      ) : (
        <span className="photo-board__empty">
          <span>DRIVE PHOTO BAY</span>
          <span>AWAITING FOLDER</span>
        </span>
      )}
      <span className="photo-board__caption">{active?.title ?? "NO PHOTO SERVICE CONNECTED"}</span>
    </button>
  );
}

function sportsValue(item: SportsItem) {
  if (item.score) return item.score;
  if (item.opponent) return `VS ${item.opponent}`;
  return item.status;
}

function calendarValue(event: CalendarEvent, timeZone?: string) {
  return `${formatDate(event.startsAt, timeZone)} ${formatTime(event.startsAt, timeZone)}`;
}

function ExpandedRows({
  title,
  rows
}: {
  title: string;
  rows: Array<{ label: string; value: string; status?: string }>;
}) {
  return (
    <DepartureBoard title={title} marker={`${rows.length}`.padStart(2, "0")}>
      {rows.length ? (
        rows.map((row, index) => (
          <SplitFlapRow key={`${row.label}-${index}`} label={row.label} value={row.value} status={row.status} accent="amber" />
        ))
      ) : (
        <SplitFlapRow label="NONE" value="NO ENTRIES" status="STANDBY" accent="amber" />
      )}
    </DepartureBoard>
  );
}

export function DashboardPage() {
  const { data, loading, error, refresh } = useDashboardData();
  const [panel, setPanel] = useState<PanelName>(null);
  const timeZone = data?.settings.location.timezone;
  const settings = data?.settings;

  const newsRows = useMemo(
    () =>
      (data?.news.items ?? []).map((item: NewsItem) => ({
        label: item.source,
        value: item.title,
        status: item.publishedAt ? formatDate(item.publishedAt, timeZone) : "WIRE"
      })),
    [data?.news.items, timeZone]
  );

  const sportsRows = useMemo(
    () =>
      (data?.sports.items ?? []).map((item) => ({
        label: item.team,
        value: sportsValue(item),
        status: item.startsAt ? formatTime(item.startsAt, timeZone) : item.status
      })),
    [data?.sports.items, timeZone]
  );

  const calendarRows = useMemo(
    () =>
      (data?.calendar.events ?? []).map((event) => ({
        label: formatTime(event.startsAt, timeZone),
        value: event.title,
        status: formatDate(event.startsAt, timeZone)
      })),
    [data?.calendar.events, timeZone]
  );

  const panelTitle = panel ? panel.toUpperCase() : "";

  return (
    <main className="app-shell dashboard-shell">
      <div className="station-frame">
        <div className="left-column">
          <ClockBoard payload={data} />
          <DepartureBoard title="WEATHER" marker="WX">
            <SplitFlapRow
              label="TEMP"
              value={
                data?.weather.temperature == null
                  ? "NO REPORT"
                  : `${data.weather.temperature}${data.weather.unit}`
              }
              status={data?.weather.condition ?? "LOADING"}
              accent="teal"
              onClick={() => setPanel("weather")}
            />
            <SplitFlapRow
              label="WIND"
              value={data?.weather.windMph == null ? "CALM" : `${data.weather.windMph} MPH`}
              status={data?.weather.humidity == null ? "HUMIDITY" : `${data.weather.humidity}% RH`}
              accent="amber"
              onClick={() => setPanel("weather")}
            />
          </DepartureBoard>
        </div>

        <div className="center-column">
          <DepartureBoard title="PHOTO ARRIVALS" marker={data?.photos.connected ? "DRIVE" : "LOCAL"}>
            <PhotoBoard
              photos={data?.photos.photos ?? []}
              seconds={settings?.dashboard.photoSeconds ?? 18}
              onOpen={() => setPanel("photos")}
            />
          </DepartureBoard>
          <DepartureBoard title="WIRE SERVICE" marker={data?.news.ok ? "LIVE" : "DELAY"}>
            <TickerStrip items={data?.news.items ?? []} seconds={settings?.dashboard.headlineSeconds ?? 9} />
            {(data?.news.items ?? []).slice(0, 3).map((item) => (
              <SplitFlapRow
                key={item.id}
                label={item.source}
                value={item.title}
                status={item.publishedAt ? formatTime(item.publishedAt, timeZone) : "WIRE"}
                onClick={() => setPanel("news")}
              />
            ))}
          </DepartureBoard>
        </div>

        <div className="right-column">
          <DepartureBoard title="SPORTS BOARD" marker="FAV">
            {sportsRows.length ? (
              sportsRows.map((row) => (
                <SplitFlapRow
                  key={row.label}
                  label={row.label}
                  value={row.value}
                  status={row.status}
                  accent="amber"
                  onClick={() => setPanel("sports")}
                />
              ))
            ) : (
              <SplitFlapRow label="TEAMS" value="NO FAVORITES" status="SETTINGS" accent="amber" onClick={() => setPanel("sports")} />
            )}
          </DepartureBoard>

          <DepartureBoard title="CALENDAR" marker={data?.calendar.connected ? "GOOG" : "AUTH"}>
            {calendarRows.length ? (
              calendarRows.slice(0, 5).map((row, index) => (
                <SplitFlapRow
                  key={`${row.label}-${index}`}
                  label={row.label}
                  value={row.value}
                  status={row.status}
                  accent="teal"
                  onClick={() => setPanel("calendar")}
                />
              ))
            ) : (
              <SplitFlapRow
                label="TODAY"
                value={data?.calendar.connected ? "NO EVENTS" : "CONNECT GOOGLE"}
                status={data?.calendar.connected ? "CLEAR" : "AUTH"}
                accent="teal"
                onClick={() => setPanel("calendar")}
              />
            )}
          </DepartureBoard>
        </div>

        <footer className="status-strip">
          <span className="status-strip__cell">
            {loading ? "SYNCING" : error ? "API DELAY" : "ALL TRACKS OPEN"}
          </span>
          <span className="status-strip__cell">{data?.weather.updatedAt ? formatTime(data.weather.updatedAt, timeZone) : "NO SYNC"}</span>
          <span className="status-strip__cell">{data?.google.connected ? "GOOGLE CONNECTED" : "GOOGLE STANDBY"}</span>
          <button className="icon-button" type="button" onClick={() => void refresh()} aria-label="Refresh dashboard">
            <RefreshCw size={24} />
          </button>
          <a className="icon-button" href="/settings" aria-label="Open settings">
            <Settings size={24} />
          </a>
        </footer>
      </div>

      <ExpandedPanel title={panelTitle} open={panel !== null} onClose={() => setPanel(null)}>
        {panel === "weather" ? (
          <ExpandedRows
            title="WEATHER"
            rows={[
              {
                label: data?.weather.location ?? "LOCAL",
                value:
                  data?.weather.temperature == null
                    ? "NO REPORT"
                    : `${data.weather.temperature}${data.weather.unit} ${data.weather.condition}`,
                status: data?.weather.ok ? "LIVE" : "DELAY"
              },
              {
                label: "WIND",
                value: data?.weather.windMph == null ? "UNAVAILABLE" : `${data.weather.windMph} MPH`,
                status: data?.weather.humidity == null ? "RH TBD" : `${data.weather.humidity}% RH`
              }
            ]}
          />
        ) : null}
        {panel === "sports" ? <ExpandedRows title="SPORTS BOARD" rows={sportsRows} /> : null}
        {panel === "calendar" ? <ExpandedRows title="CALENDAR" rows={calendarRows} /> : null}
        {panel === "news" ? <ExpandedRows title="WIRE SERVICE" rows={newsRows} /> : null}
        {panel === "photos" ? (
          <div className="expanded-photo-grid">
            {(data?.photos.photos ?? []).length ? (
              data?.photos.photos.map((photo) => (
                <figure key={photo.id} className="expanded-photo-grid__item">
                  <img src={photo.imageUrl} alt={photo.title} />
                  <figcaption>{photo.title}</figcaption>
                </figure>
              ))
            ) : (
              <DepartureBoard title="PHOTO ARRIVALS" marker="00">
                <SplitFlapRow label="DRIVE" value="NO PHOTOS FOUND" status="SETTINGS" accent="amber" />
              </DepartureBoard>
            )}
          </div>
        ) : null}
      </ExpandedPanel>

      <div className="ambient-icons" aria-hidden="true">
        <CloudSun />
        <Trophy />
        <CalendarDays />
        <Image />
      </div>
    </main>
  );
}
