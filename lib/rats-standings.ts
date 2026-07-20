import type { StandingTeam } from "@/lib/mock-data";

export const RATS_SEASON = "summer-2026";
export const RATS_DIVISION = "Thursday Koed D-3";
export const RATS_BARTLETT_TEAM_NAME = "Bartlett Bartlett Bartlett";
export const RATS_STANDINGS_ENDPOINT = "https://service.rats.team.op-dev.io/get-aggregate";
export const RATS_CACHE_TTL_MS = 60 * 60 * 1000;
export const RATS_FETCH_TIMEOUT_MS = 10 * 1000;

export const RATS_STORAGE_KEYS = {
  season: "rats.season",
  division: "rats.division",
  team: "rats.team",
  standingsCache: "rats.standings.cache.v1",
} as const;

export type RatsTeam = {
  name: string;
  day: string;
  gender: string;
  division: string | number;
};

export type RatsEvent = {
  home_team_name: string;
  away_team_name: string;
  score: string | null;
};

export type RatsAggregateResponse = {
  events: RatsEvent[];
  teams: RatsTeam[];
  events_last_updated?: string;
  teams_last_updated?: string;
};

export type RatsStandingsCache = {
  version: 1;
  season: string;
  division: string;
  fetchedAt: number;
  sourceUrl: string;
  teams: StandingTeam[];
};

type WorkingStanding = Omit<StandingTeam, "position" | "played" | "goalDifference">;

export async function fetchRatsAggregate(
  season = RATS_SEASON,
): Promise<RatsAggregateResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), RATS_FETCH_TIMEOUT_MS);

  let response: Response;

  try {
    response = await fetch(RATS_STANDINGS_ENDPOINT, {
      method: "POST",
      mode: "cors",
      cache: "no-store",
      signal: controller.signal,
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({ season }),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("RATS standings request timed out.");
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    throw new Error(`RATS standings request failed with ${response.status}`);
  }

  const payload = (await response.json()) as Partial<RatsAggregateResponse>;

  if (!Array.isArray(payload.teams) || !Array.isArray(payload.events)) {
    throw new Error("RATS standings response was missing teams or events.");
  }

  return {
    events: payload.events,
    teams: payload.teams,
    events_last_updated: payload.events_last_updated,
    teams_last_updated: payload.teams_last_updated,
  };
}

export function deriveRatsStandings(
  aggregate: RatsAggregateResponse,
  division = RATS_DIVISION,
): StandingTeam[] {
  const teamsInDivision = new Set(
    aggregate.teams.filter((team) => getDivisionKey(team) === division).map((team) => team.name),
  );
  const standingsByTeam = new Map<string, WorkingStanding>();

  for (const event of aggregate.events) {
    const homeInDivision = teamsInDivision.has(event.home_team_name);
    const awayInDivision = teamsInDivision.has(event.away_team_name);

    if (!homeInDivision && !awayInDivision) {
      continue;
    }

    const score = parseScore(event.score);

    for (const side of [
      { name: event.home_team_name, goalsFor: score?.home ?? 0, goalsAgainst: score?.away ?? 0 },
      { name: event.away_team_name, goalsFor: score?.away ?? 0, goalsAgainst: score?.home ?? 0 },
    ]) {
      if (!teamsInDivision.has(side.name)) {
        continue;
      }

      const standing = getOrCreateStanding(standingsByTeam, side.name);

      if (!score) {
        continue;
      }

      standing.goalsFor += side.goalsFor;
      standing.goalsAgainst += side.goalsAgainst;

      if (side.goalsFor > side.goalsAgainst) {
        standing.wins += 1;
        standing.points += 3;
      } else if (side.goalsFor < side.goalsAgainst) {
        standing.losses += 1;
      } else {
        standing.draws += 1;
        standing.points += 1;
      }
    }
  }

  return Array.from(standingsByTeam.values())
    .map((team) => ({
      ...team,
      position: 0,
      played: team.wins + team.draws + team.losses,
      goalDifference: team.goalsFor - team.goalsAgainst,
    }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor ||
        a.team.localeCompare(b.team),
    )
    .map((team, index) => ({
      ...team,
      position: index + 1,
    }));
}

export function createRatsStandingsCache(
  teams: StandingTeam[],
  fetchedAt = Date.now(),
): RatsStandingsCache {
  return {
    version: 1,
    season: RATS_SEASON,
    division: RATS_DIVISION,
    fetchedAt,
    sourceUrl: RATS_STANDINGS_ENDPOINT,
    teams,
  };
}

export function parseRatsStandingsCache(value: string | null): RatsStandingsCache | null {
  if (!value) {
    return null;
  }

  try {
    const parsed = JSON.parse(value) as Partial<RatsStandingsCache>;

    if (
      parsed.version !== 1 ||
      parsed.season !== RATS_SEASON ||
      parsed.division !== RATS_DIVISION ||
      typeof parsed.fetchedAt !== "number" ||
      parsed.sourceUrl !== RATS_STANDINGS_ENDPOINT ||
      !Array.isArray(parsed.teams) ||
      !parsed.teams.every(isStandingTeam)
    ) {
      return null;
    }

    return parsed as RatsStandingsCache;
  } catch {
    return null;
  }
}

export function isRatsStandingsCacheFresh(cache: RatsStandingsCache, now = Date.now()) {
  return now - cache.fetchedAt < RATS_CACHE_TTL_MS;
}

function getDivisionKey(team: RatsTeam) {
  return `${team.day} ${team.gender} D-${team.division}`;
}

function parseScore(score: string | null) {
  if (!score) {
    return null;
  }

  const match = score.match(/^(\d+)-(\d+)$/);

  if (!match) {
    return null;
  }

  return {
    home: Number(match[1]),
    away: Number(match[2]),
  };
}

function getOrCreateStanding(standingsByTeam: Map<string, WorkingStanding>, team: string) {
  const current = standingsByTeam.get(team);

  if (current) {
    return current;
  }

  const next = {
    team,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    points: 0,
  };

  standingsByTeam.set(team, next);

  return next;
}

function isStandingTeam(value: unknown): value is StandingTeam {
  if (!value || typeof value !== "object") {
    return false;
  }

  const team = value as StandingTeam;

  return (
    typeof team.position === "number" &&
    typeof team.team === "string" &&
    typeof team.played === "number" &&
    typeof team.wins === "number" &&
    typeof team.draws === "number" &&
    typeof team.losses === "number" &&
    typeof team.goalsFor === "number" &&
    typeof team.goalsAgainst === "number" &&
    typeof team.goalDifference === "number" &&
    typeof team.points === "number"
  );
}
