import type { DashboardSettings, SportsItem, SportsPayload } from "../../shared/types.js";
import { env } from "../env.js";

type FetchLike = typeof fetch;

type SportsDbEvent = {
  idEvent?: string;
  strEvent?: string;
  strHomeTeam?: string;
  strAwayTeam?: string;
  intHomeScore?: string | null;
  intAwayScore?: string | null;
  strStatus?: string | null;
  strTimestamp?: string;
  dateEvent?: string;
  strTime?: string;
};

function formatEvent(teamLabel: string, league: string, event: SportsDbEvent, fallbackId: string): SportsItem {
  const home = event.strHomeTeam ?? "";
  const away = event.strAwayTeam ?? "";
  const opponent = home.includes(teamLabel) ? away : home || event.strEvent;
  const hasScore = event.intHomeScore != null && event.intAwayScore != null;

  return {
    id: event.idEvent ?? fallbackId,
    team: teamLabel,
    league,
    opponent,
    status: event.strStatus ?? (hasScore ? "Final" : "Scheduled"),
    score: hasScore ? `${event.intAwayScore} - ${event.intHomeScore}` : undefined,
    startsAt: event.strTimestamp ?? (event.dateEvent ? `${event.dateEvent}T${event.strTime ?? "00:00:00"}` : undefined)
  };
}

async function fetchTeamEvents(teamId: string, fetcher: FetchLike) {
  const apiKey = env.sportsDbApiKey;
  const [next, last] = await Promise.all([
    fetcher(`https://www.thesportsdb.com/api/v1/json/${apiKey}/eventsnext.php?id=${teamId}`),
    fetcher(`https://www.thesportsdb.com/api/v1/json/${apiKey}/eventslast.php?id=${teamId}`)
  ]);

  const nextJson = next.ok ? ((await next.json()) as { events?: SportsDbEvent[] }) : { events: [] };
  const lastJson = last.ok ? ((await last.json()) as { results?: SportsDbEvent[] }) : { results: [] };
  return {
    next: nextJson.events ?? [],
    last: lastJson.results ?? []
  };
}

export async function getSports(settings: DashboardSettings, fetcher: FetchLike = fetch): Promise<SportsPayload> {
  const items: SportsItem[] = [];
  const failures: string[] = [];

  await Promise.all(
    settings.sports.teams.map(async (team) => {
      try {
        const events = await fetchTeamEvents(team.teamId, fetcher);
        const selected = events.next[0] ?? events.last[0];
        if (selected) {
          items.push(formatEvent(team.label, team.league, selected, team.teamId));
        } else {
          items.push({
            id: team.teamId,
            team: team.label,
            league: team.league,
            status: "No games found"
          });
        }
      } catch (error) {
        failures.push(`${team.label}: ${error instanceof Error ? error.message : "scores unavailable"}`);
        items.push({
          id: team.teamId,
          team: team.label,
          league: team.league,
          status: "Unavailable"
        });
      }
    })
  );

  return {
    ok: failures.length === 0,
    message: failures.length ? failures.join("; ") : undefined,
    updatedAt: new Date().toISOString(),
    items
  };
}
