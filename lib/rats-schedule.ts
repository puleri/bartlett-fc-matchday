import type { Match } from "@/lib/mock-data";
import {
  RATS_BARTLETT_TEAM_NAME,
  RATS_FETCH_TIMEOUT_MS,
  RATS_SEASON,
} from "@/lib/rats-standings";

export const RATS_BARTLETT_SCHEDULE_KEY = `${RATS_BARTLETT_TEAM_NAME}| Thursday - 3`;
export const RATS_SCHEDULE_ENDPOINT = "https://service.rats.team.op-dev.io/get-schedule";
export const RATS_SCHEDULE_CACHE_TTL_MS = 60 * 60 * 1000;

export const RATS_SCHEDULE_STORAGE_KEYS = {
  scheduleCache: "rats.schedule.cache.v1",
} as const;

export type BartlettScheduleEvent = {
  id: string;
  type: "game" | "bye";
  date: string;
  time: string;
  timezone: string;
  homeAway: "Home" | "Away" | "";
  opponent: string;
  location: string;
  shirtColor: string;
  opponentShirtColor: string;
  notes: string;
  dateTimeLabel: string;
  kickoffLabel: string;
};

export type RatsScheduleCache = {
  version: 1;
  season: string;
  team: string;
  fetchedAt: number;
  sourceUrl: string;
  events: BartlettScheduleEvent[];
};

type UpcomingSchedule = {
  currentEvent: BartlettScheduleEvent | null;
  nextEvent: BartlettScheduleEvent | null;
  currentMatch: Match;
  nextMatch: Match | null;
};

const SCHEDULE_COLUMNS = {
  eventType: 0,
  startDate: 1,
  startTime: 2,
  timezone: 5,
  homeAway: 6,
  opponent: 7,
  location: 8,
  shirtColor: 9,
  opponentShirtColor: 10,
  notes: 13,
} as const;

export async function fetchBartlettSchedule(): Promise<BartlettScheduleEvent[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), RATS_FETCH_TIMEOUT_MS);

  let response: Response;

  try {
    response = await fetch(RATS_SCHEDULE_ENDPOINT, {
      method: "POST",
      mode: "cors",
      cache: "no-store",
      signal: controller.signal,
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        season: RATS_SEASON,
        key: RATS_BARTLETT_SCHEDULE_KEY,
      }),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("RATS schedule request timed out.");
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    throw new Error(`RATS schedule request failed with ${response.status}`);
  }

  const rows = (await response.json()) as unknown;

  if (!Array.isArray(rows)) {
    throw new Error("RATS schedule response was not a row array.");
  }

  return normalizeBartlettSchedule(rows);
}

export function normalizeBartlettSchedule(rows: unknown[]): BartlettScheduleEvent[] {
  return rows
    .slice(1)
    .filter((row): row is string[] => Array.isArray(row))
    .map((row, index) => normalizeScheduleRow(row, index))
    .filter((event): event is BartlettScheduleEvent => Boolean(event))
    .sort((a, b) => getScheduleTimestamp(a) - getScheduleTimestamp(b));
}

export function getUpcomingSchedule(
  events: BartlettScheduleEvent[],
  now = new Date(),
): UpcomingSchedule {
  const today = startOfLocalDay(now).getTime();
  const upcoming = events.filter((event) => getScheduleDate(event).getTime() >= today);
  const currentEvent = upcoming[0] ?? null;
  const nextEvent = upcoming[1] ?? null;

  return {
    currentEvent,
    nextEvent,
    currentMatch: currentEvent ? scheduleEventToMatch(currentEvent, nextEvent) : seasonCompleteMatch(),
    nextMatch: nextEvent ? scheduleEventToMatch(nextEvent, null) : null,
  };
}

export function createRatsScheduleCache(
  events: BartlettScheduleEvent[],
  fetchedAt = Date.now(),
): RatsScheduleCache {
  return {
    version: 1,
    season: RATS_SEASON,
    team: RATS_BARTLETT_TEAM_NAME,
    fetchedAt,
    sourceUrl: RATS_SCHEDULE_ENDPOINT,
    events,
  };
}

export function parseRatsScheduleCache(value: string | null): RatsScheduleCache | null {
  if (!value) {
    return null;
  }

  try {
    const parsed = JSON.parse(value) as Partial<RatsScheduleCache>;

    if (
      parsed.version !== 1 ||
      parsed.season !== RATS_SEASON ||
      parsed.team !== RATS_BARTLETT_TEAM_NAME ||
      parsed.sourceUrl !== RATS_SCHEDULE_ENDPOINT ||
      typeof parsed.fetchedAt !== "number" ||
      !Array.isArray(parsed.events) ||
      !parsed.events.every(isBartlettScheduleEvent)
    ) {
      return null;
    }

    return parsed as RatsScheduleCache;
  } catch {
    return null;
  }
}

export function isRatsScheduleCacheFresh(cache: RatsScheduleCache, now = Date.now()) {
  return now - cache.fetchedAt < RATS_SCHEDULE_CACHE_TTL_MS;
}

export function isScheduleEventPast(event: BartlettScheduleEvent, now = new Date()) {
  return getScheduleDate(event).getTime() < startOfLocalDay(now).getTime();
}

function normalizeScheduleRow(row: string[], index: number): BartlettScheduleEvent | null {
  const type = row[SCHEDULE_COLUMNS.eventType]?.toLowerCase();
  const date = row[SCHEDULE_COLUMNS.startDate] ?? "";

  if ((type !== "game" && type !== "bye") || !date) {
    return null;
  }

  const time = row[SCHEDULE_COLUMNS.startTime] ?? "";
  const homeAway = normalizeHomeAway(row[SCHEDULE_COLUMNS.homeAway] ?? "");
  const opponent = row[SCHEDULE_COLUMNS.opponent] ?? "";
  const location = row[SCHEDULE_COLUMNS.location] ?? "";
  const dateTimeLabel = formatScheduleDateTime(date, time);

  return {
    id: `${date}-${type}-${opponent || "bye"}-${index}`,
    type,
    date,
    time,
    timezone: row[SCHEDULE_COLUMNS.timezone] || "US/Pacific",
    homeAway,
    opponent,
    location,
    shirtColor: row[SCHEDULE_COLUMNS.shirtColor] ?? "",
    opponentShirtColor: row[SCHEDULE_COLUMNS.opponentShirtColor] ?? "",
    notes: row[SCHEDULE_COLUMNS.notes] ?? "",
    dateTimeLabel,
    kickoffLabel: type === "bye" ? "No kickoff" : formatKickoff(time),
  };
}

function scheduleEventToMatch(
  event: BartlettScheduleEvent,
  nextEvent: BartlettScheduleEvent | null,
): Match {
  if (event.type === "bye") {
    return {
      status: "bye",
      eyebrow: "This Week's Schedule",
      headline: "Bartlett FC BYE Week",
      opponent: "BYE",
      dateTime: event.dateTimeLabel,
      location: "No fixture scheduled",
      homeAway: "BYE",
      kickoffWindow: "Rest week",
      note: nextEvent
        ? `Bartlett FC is off this week. The next scheduled fixture is ${formatNextEventInline(nextEvent)}.`
        : "Bartlett FC is off this week with no remaining fixtures listed on the Summer 2026 schedule.",
      formLine: "BYE Week",
    };
  }

  const opponentLine = event.homeAway === "Away" ? `at ${event.opponent}` : `vs ${event.opponent}`;
  const kitLine = [event.shirtColor && `Bartlett in ${event.shirtColor}`, event.opponentShirtColor && `${event.opponent} in ${event.opponentShirtColor}`]
    .filter(Boolean)
    .join("; ");

  return {
    status: "game",
    eyebrow: "This Week's Match",
    headline: `Bartlett FC ${opponentLine}`,
    opponent: event.opponent,
    dateTime: event.dateTimeLabel,
    location: event.location || "Location TBD",
    homeAway: event.homeAway || "Home",
    kickoffWindow: event.kickoffLabel,
    note:
      `${event.homeAway || "Match"} fixture ${opponentLine} at ${event.location || "a location to be determined"}.` +
      `${kitLine ? ` ${kitLine}.` : ""}` +
      `${event.notes ? ` ${event.notes}` : ""}`,
    formLine: event.homeAway === "Away" ? "Road Match" : "Home Match",
  };
}

function seasonCompleteMatch(): Match {
  return {
    status: "season-complete",
    eyebrow: "Season Schedule",
    headline: "Summer 2026 Schedule Complete",
    opponent: "Season Complete",
    dateTime: "No remaining fixtures",
    location: "Season complete",
    homeAway: "Season",
    kickoffWindow: "All fixtures played",
    note: "There are no upcoming Bartlett FC fixtures left on the current RATS Summer 2026 schedule.",
    formLine: "Final",
  };
}

function formatNextEventInline(event: BartlettScheduleEvent) {
  if (event.type === "bye") {
    return `a BYE on ${event.dateTimeLabel}`;
  }

  const opponentLine = event.homeAway === "Away" ? `at ${event.opponent}` : `vs ${event.opponent}`;

  return `${opponentLine} on ${event.dateTimeLabel}`;
}

function normalizeHomeAway(value: string): "Home" | "Away" | "" {
  return value === "Home" || value === "Away" ? value : "";
}

function formatScheduleDateTime(date: string, time: string) {
  const dateLabel = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(getScheduleDate({ date } as BartlettScheduleEvent));
  const timeLabel = formatTime(time);

  return timeLabel ? `${dateLabel} - ${timeLabel}` : dateLabel;
}

function formatKickoff(time: string) {
  const timeLabel = formatTime(time);

  return timeLabel ? `Kickoff ${timeLabel}` : "Kickoff TBD";
}

function formatTime(time: string) {
  if (!time || time.startsWith("00:01")) {
    return "";
  }

  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(`2000-01-01T${time}`));
}

function getScheduleTimestamp(event: BartlettScheduleEvent) {
  return new Date(`${event.date}T${event.time || "00:00:00"}`).getTime();
}

function getScheduleDate(event: Pick<BartlettScheduleEvent, "date">) {
  return new Date(`${event.date}T00:00:00`);
}

function startOfLocalDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isBartlettScheduleEvent(value: unknown): value is BartlettScheduleEvent {
  if (!value || typeof value !== "object") {
    return false;
  }

  const event = value as BartlettScheduleEvent;

  return (
    typeof event.id === "string" &&
    (event.type === "game" || event.type === "bye") &&
    typeof event.date === "string" &&
    typeof event.time === "string" &&
    typeof event.dateTimeLabel === "string" &&
    typeof event.kickoffLabel === "string"
  );
}
