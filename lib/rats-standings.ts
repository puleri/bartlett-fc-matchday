import type { StandingTeam } from "@/lib/mock-data";
import { parseRatsSeason, type RatsSeason } from "@/lib/rats-season";

export const RATS_DIVISION = "Thursday Koed D-3";
export const RATS_BARTLETT_TEAM_NAME = "Bartlett Bartlett Bartlett";
export const RATS_STANDINGS_ENDPOINT = "https://service.rats.team.op-dev.io/get-aggregate";
export const RATS_CACHE_TTL_MS = 60 * 60 * 1000;
export const RATS_FETCH_TIMEOUT_MS = 10 * 1000;

export const RATS_STORAGE_KEYS = {
  season: "rats.season",
  division: "rats.division",
  team: "rats.team",
  standingsCache: "rats.standings.cache.v2",
} as const;

export type RatsTeam = {
  name: string;
  day: string;
  gender: string;
  division: string | number;
  schedule_key?: string;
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

export type RatsStandingsQuality = {
  validScores: number;
  unavailableScores: number;
  pendingScores: number;
  message: string | null;
};

export type RatsStandingsCache = {
  version: 2;
  season: string;
  division: string;
  fetchedAt: number;
  sourceUrl: string;
  teams: StandingTeam[];
  dataQualityMessage: string | null;
};

type WorkingStanding = Omit<StandingTeam, "position" | "played" | "goalDifference">;

export async function fetchRatsAggregate(season: string): Promise<RatsAggregateResponse> {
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

  const payload = (await response.json()) as unknown;

  if (!payload || typeof payload !== "object") {
    throw new Error("RATS standings response was not an object.");
  }

  const candidate = payload as Partial<RatsAggregateResponse>;

  if (!Array.isArray(candidate.teams) || !Array.isArray(candidate.events)) {
    throw new Error("RATS standings response was missing teams or events.");
  }

  return {
    events: candidate.events.map(normalizeRatsEvent).filter((event): event is RatsEvent => Boolean(event)),
    teams: candidate.teams.map(normalizeRatsTeam).filter((team): team is RatsTeam => Boolean(team)),
    events_last_updated: cleanText(candidate.events_last_updated) || undefined,
    teams_last_updated: cleanText(candidate.teams_last_updated) || undefined,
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

  for (const team of teamsInDivision) {
    getOrCreateStanding(standingsByTeam, team);
  }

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
  season: RatsSeason,
  dataQualityMessage: string | null,
  fetchedAt = Date.now(),
): RatsStandingsCache {
  return {
    version: 2,
    season: season.slug,
    division: RATS_DIVISION,
    fetchedAt,
    sourceUrl: RATS_STANDINGS_ENDPOINT,
    teams,
    dataQualityMessage,
  };
}

export function parseRatsStandingsCache(value: string | null): RatsStandingsCache | null {
  if (!value) {
    return null;
  }

  try {
    const parsed = JSON.parse(value) as Partial<RatsStandingsCache>;

    if (
      parsed.version !== 2 ||
      !parseRatsSeason(parsed.season) ||
      parsed.division !== RATS_DIVISION ||
      !isFiniteNumber(parsed.fetchedAt) ||
      parsed.sourceUrl !== RATS_STANDINGS_ENDPOINT ||
      !Array.isArray(parsed.teams) ||
      !parsed.teams.every(isStandingTeam) ||
      (parsed.dataQualityMessage !== null && typeof parsed.dataQualityMessage !== "string")
    ) {
      return null;
    }

    return parsed as RatsStandingsCache;
  } catch {
    return null;
  }
}

export function isRatsStandingsCacheFresh(cache: RatsStandingsCache, now = Date.now()) {
  return (
    Number.isFinite(now) &&
    Number.isFinite(cache.fetchedAt) &&
    now >= cache.fetchedAt &&
    now - cache.fetchedAt < RATS_CACHE_TTL_MS
  );
}

export function getRatsStandingsQuality(
  aggregate: RatsAggregateResponse,
  division = RATS_DIVISION,
): RatsStandingsQuality {
  const teamsInDivision = new Set(
    aggregate.teams.filter((team) => getDivisionKey(team) === division).map((team) => team.name),
  );
  let validScores = 0;
  let unavailableScores = 0;
  let pendingScores = 0;

  for (const event of aggregate.events) {
    if (!teamsInDivision.has(event.home_team_name) && !teamsInDivision.has(event.away_team_name)) {
      continue;
    }

    if (!event.score) {
      pendingScores += 1;
    } else if (parseScore(event.score)) {
      validScores += 1;
    } else {
      unavailableScores += 1;
    }
  }

  return {
    validScores,
    unavailableScores,
    pendingScores,
    message:
      unavailableScores > 0
        ? `${unavailableScores} ${unavailableScores === 1 ? "result is" : "results are"} temporarily unavailable from the league source. Those matches are excluded until valid scores are posted.`
        : null,
  };
}

function getDivisionKey(team: RatsTeam) {
  return `${team.day} ${team.gender} D-${team.division}`;
}

export function parseScore(score: unknown) {
  if (typeof score !== "string") {
    return null;
  }

  const match = score.trim().match(/^(\d+)-(\d+)$/);

  if (!match) {
    return null;
  }

  const home = Number(match[1]);
  const away = Number(match[2]);

  return Number.isSafeInteger(home) && Number.isSafeInteger(away) ? { home, away } : null;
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
    isFiniteNumber(team.position) &&
    typeof team.team === "string" &&
    team.team.trim().length > 0 &&
    isFiniteNumber(team.played) &&
    isFiniteNumber(team.wins) &&
    isFiniteNumber(team.draws) &&
    isFiniteNumber(team.losses) &&
    isFiniteNumber(team.goalsFor) &&
    isFiniteNumber(team.goalsAgainst) &&
    isFiniteNumber(team.goalDifference) &&
    isFiniteNumber(team.points)
  );
}

function normalizeRatsTeam(value: unknown): RatsTeam | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const team = value as Partial<RatsTeam>;
  const name = cleanText(team.name);
  const day = cleanText(team.day);
  const gender = cleanText(team.gender);
  const division =
    typeof team.division === "number" && Number.isFinite(team.division)
      ? team.division
      : cleanText(team.division);

  if (!name || !day || !gender || division === "") {
    return null;
  }

  return {
    name,
    day,
    gender,
    division,
    schedule_key: cleanText(team.schedule_key) || undefined,
  };
}

function normalizeRatsEvent(value: unknown): RatsEvent | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const event = value as Partial<RatsEvent>;
  const homeTeam = cleanText(event.home_team_name);
  const awayTeam = cleanText(event.away_team_name);

  if (!homeTeam || !awayTeam) {
    return null;
  }

  return {
    home_team_name: homeTeam,
    away_team_name: awayTeam,
    score: typeof event.score === "string" ? event.score.trim() || null : null,
  };
}

function cleanText(value: unknown) {
  if (typeof value !== "string") {
    return "";
  }

  const text = value.trim();

  return /^(nan|null|none|undefined)$/i.test(text) ? "" : text;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}
