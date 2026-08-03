import type { Match } from "@/lib/mock-data";
import {
  RATS_BARTLETT_TEAM_NAME,
  RATS_FETCH_TIMEOUT_MS,
} from "@/lib/rats-standings";
import { getNextRatsSeason, parseRatsSeason, type RatsSeason } from "@/lib/rats-season";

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

export async function fetchBartlettSchedule(
  season: string,
  scheduleKey = RATS_BARTLETT_SCHEDULE_KEY,
): Promise<BartlettScheduleEvent[]> {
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
        season,
        key: scheduleKey,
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
  const events = rows
    .slice(1)
    .filter((row): row is unknown[] => Array.isArray(row))
    .map((row, index) => normalizeScheduleRow(row, index))
    .filter((event): event is BartlettScheduleEvent => Boolean(event))
    .sort((a, b) => getScheduleTimestamp(a) - getScheduleTimestamp(b));

  return Array.from(new Map(events.map((event) => [getScheduleIdentity(event), event])).values());
}

export function getUpcomingSchedule(
  events: BartlettScheduleEvent[],
  season: RatsSeason,
  now = new Date(),
): UpcomingSchedule {
  const today = startOfLocalDay(now).getTime();
  const upcoming = events.filter((event) => {
    const eventTime = getScheduleDate(event)?.getTime();

    return typeof eventTime === "number" && Number.isFinite(eventTime) && eventTime >= today;
  });
  const currentEvent = upcoming[0] ?? null;
  const nextEvent = upcoming[1] ?? null;

  return {
    currentEvent,
    nextEvent,
    currentMatch: currentEvent
      ? scheduleEventToMatch(currentEvent, nextEvent, season)
      : createBetweenSeasonsMatch(season),
    nextMatch: nextEvent ? scheduleEventToMatch(nextEvent, null, season) : null,
  };
}

export function createRatsScheduleCache(
  events: BartlettScheduleEvent[],
  season: RatsSeason,
  fetchedAt = Date.now(),
): RatsScheduleCache {
  return {
    version: 1,
    season: season.slug,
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
      !parseRatsSeason(parsed.season) ||
      parsed.team !== RATS_BARTLETT_TEAM_NAME ||
      parsed.sourceUrl !== RATS_SCHEDULE_ENDPOINT ||
      !isFiniteNumber(parsed.fetchedAt) ||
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
  return (
    Number.isFinite(now) &&
    Number.isFinite(cache.fetchedAt) &&
    now >= cache.fetchedAt &&
    now - cache.fetchedAt < RATS_SCHEDULE_CACHE_TTL_MS
  );
}

export function isScheduleEventPast(event: BartlettScheduleEvent, now = new Date()) {
  const eventDate = getScheduleDate(event);

  return eventDate ? eventDate.getTime() < startOfLocalDay(now).getTime() : false;
}

export function getNextScheduleTimestamp(
  events: BartlettScheduleEvent[],
  now = new Date(),
): number | null {
  const today = startOfLocalDay(now).getTime();
  const timestamps = events
    .map(getScheduleTimestamp)
    .filter((timestamp) => Number.isFinite(timestamp) && timestamp >= today);

  return timestamps.length > 0 ? Math.min(...timestamps) : null;
}

export function createScheduleUnavailableMatch(season: RatsSeason): Match {
  return {
    status: "unavailable",
    eyebrow: "Matchday Update",
    headline: "Schedule temporarily unavailable",
    opponent: "Schedule unavailable",
    dateTime: "Check back shortly",
    location: "Details pending",
    homeAway: "Update",
    kickoffWindow: "Not yet confirmed",
    note: `We could not verify the ${season.label} schedule. The matchday hub will retry automatically, and cached fixtures will appear whenever they are available.`,
    formLine: "Stand By",
  };
}

export function createScheduleLoadingMatch(season: RatsSeason): Match {
  return {
    status: "loading",
    eyebrow: "Matchday Hub",
    headline: "Checking the latest fixtures",
    opponent: "Loading schedule",
    dateTime: season.label,
    location: "Confirming match details",
    homeAway: "Update",
    kickoffWindow: "One moment",
    note: "We are syncing Bartlett FC's schedule and will show the next match as soon as it is verified.",
    formLine: "Syncing",
  };
}

export function createAwaitingScheduleMatch(season: RatsSeason): Match {
  return {
    status: "between-seasons",
    eyebrow: "Between Seasons",
    headline: `${season.label} fixtures are coming soon`,
    opponent: "Awaiting schedule",
    dateTime: "Dates not yet posted",
    location: "Fixtures pending",
    homeAway: "Break",
    kickoffWindow: "Schedule not yet posted",
    note: `RATS has not published Bartlett FC's ${season.label} schedule yet. This page checks automatically, so the next fixture will appear here as soon as it is released.`,
    formLine: "Ready for More",
  };
}

function normalizeScheduleRow(row: unknown[], index: number): BartlettScheduleEvent | null {
  const type = cleanText(row[SCHEDULE_COLUMNS.eventType]).toLowerCase();
  const date = cleanText(row[SCHEDULE_COLUMNS.startDate]);

  if ((type !== "game" && type !== "bye") || !getScheduleDate({ date })) {
    return null;
  }

  const time = normalizeTime(cleanText(row[SCHEDULE_COLUMNS.startTime]));
  const homeAway = normalizeHomeAway(cleanText(row[SCHEDULE_COLUMNS.homeAway]));
  const opponent = cleanText(row[SCHEDULE_COLUMNS.opponent]);
  const location = cleanText(row[SCHEDULE_COLUMNS.location]);
  const dateTimeLabel = formatScheduleDateTime(date, time);

  return {
    id: `${date}-${type}-${opponent || "bye"}-${index}`,
    type,
    date,
    time,
    timezone: cleanText(row[SCHEDULE_COLUMNS.timezone]) || "US/Pacific",
    homeAway,
    opponent,
    location,
    shirtColor: cleanText(row[SCHEDULE_COLUMNS.shirtColor]),
    opponentShirtColor: cleanText(row[SCHEDULE_COLUMNS.opponentShirtColor]),
    notes: cleanText(row[SCHEDULE_COLUMNS.notes]),
    dateTimeLabel,
    kickoffLabel: type === "bye" ? "No kickoff" : formatKickoff(time),
  };
}

function scheduleEventToMatch(
  event: BartlettScheduleEvent,
  nextEvent: BartlettScheduleEvent | null,
  season: RatsSeason,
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
        : `Bartlett FC is off this week with no remaining fixtures listed on the ${season.label} schedule.`,
      formLine: "BYE Week",
    };
  }

  const opponentLine = event.homeAway === "Away" ? `at ${event.opponent}` : `vs ${event.opponent}`;
  const kitLine = [
    event.shirtColor && `Bartlett in ${event.shirtColor}`,
    event.opponentShirtColor && `${event.opponent} in ${event.opponentShirtColor}`,
  ]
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

function createBetweenSeasonsMatch(season: RatsSeason): Match {
  const nextSeason = getNextRatsSeason(season);

  return {
    status: "between-seasons",
    eyebrow: "Between Seasons",
    headline: `${season.label} is in the books`,
    opponent: "Awaiting schedule",
    dateTime: `${nextSeason.label} dates coming soon`,
    location: "Fixtures pending",
    homeAway: "Break",
    kickoffWindow: "Schedule not yet posted",
    note: `The ${season.label} schedule is complete. We are waiting for RATS to publish ${nextSeason.label} fixtures and will update this page automatically when they arrive.`,
    formLine: "Reset & Reload",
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
  const scheduleDate = getScheduleDate({ date });

  if (!scheduleDate) {
    return "Date TBD";
  }

  const dateLabel = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(scheduleDate);
  const timeLabel = formatTime(time);

  return timeLabel ? `${dateLabel} - ${timeLabel}` : dateLabel;
}

function formatKickoff(time: string) {
  const timeLabel = formatTime(time);

  return timeLabel ? `Kickoff ${timeLabel}` : "Kickoff TBD";
}

function formatTime(time: string) {
  const normalizedTime = normalizeTime(time);

  if (!normalizedTime || normalizedTime.startsWith("00:01")) {
    return "";
  }

  const timeDate = new Date(`2000-01-01T${normalizedTime}`);

  if (!Number.isFinite(timeDate.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(timeDate);
}

function getScheduleTimestamp(event: BartlettScheduleEvent) {
  const date = getScheduleDate(event);

  if (!date) {
    return Number.POSITIVE_INFINITY;
  }

  const [hours = 0, minutes = 0, seconds = 0] = normalizeTime(event.time)
    .split(":")
    .map(Number);

  date.setHours(hours, minutes, seconds, 0);

  return date.getTime();
}

function getScheduleDate(event: Pick<BartlettScheduleEvent, "date">) {
  const match = event.date.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    !Number.isFinite(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function startOfLocalDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function normalizeTime(value: string) {
  const match = value.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);

  if (!match) {
    return "";
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = Number(match[3] ?? 0);

  if (hours > 23 || minutes > 59 || seconds > 59) {
    return "";
  }

  return [hours, minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
}

function cleanText(value: unknown) {
  if (typeof value !== "string") {
    return "";
  }

  const text = value.trim();

  return /^(nan|null|none|undefined)$/i.test(text) ? "" : text;
}

function getScheduleIdentity(event: BartlettScheduleEvent) {
  return [event.type, event.date, event.time, event.opponent, event.homeAway].join("|");
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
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
    Boolean(getScheduleDate(event)) &&
    typeof event.time === "string" &&
    typeof event.timezone === "string" &&
    (event.homeAway === "Home" || event.homeAway === "Away" || event.homeAway === "") &&
    typeof event.opponent === "string" &&
    typeof event.location === "string" &&
    typeof event.shirtColor === "string" &&
    typeof event.opponentShirtColor === "string" &&
    typeof event.notes === "string" &&
    typeof event.dateTimeLabel === "string" &&
    typeof event.kickoffLabel === "string"
  );
}
