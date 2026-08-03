import {
  fetchBartlettSchedule,
  getNextScheduleTimestamp,
  type BartlettScheduleEvent,
} from "@/lib/rats-schedule";
import {
  getCurrentRatsSeason,
  getRatsSeasonCandidates,
  type RatsSeason,
} from "@/lib/rats-season";

export type RatsScheduleDiscovery = {
  season: RatsSeason;
  events: BartlettScheduleEvent[];
};

type SeasonProbe = RatsScheduleDiscovery & {
  error: Error | null;
};

let recentDiscovery:
  | {
      requestedAt: number;
      promise: Promise<RatsScheduleDiscovery>;
    }
  | undefined;

const DISCOVERY_DEDUPE_MS = 30 * 1000;

export function discoverBartlettSchedule(now = new Date()): Promise<RatsScheduleDiscovery> {
  const requestedAt = Date.now();

  if (
    recentDiscovery &&
    requestedAt - recentDiscovery.requestedAt >= 0 &&
    requestedAt - recentDiscovery.requestedAt < DISCOVERY_DEDUPE_MS
  ) {
    return recentDiscovery.promise;
  }

  const promise = probeLikelySeasons(now);
  recentDiscovery = { requestedAt, promise };

  return promise;
}

async function probeLikelySeasons(now: Date): Promise<RatsScheduleDiscovery> {
  const currentSeason = getCurrentRatsSeason(now);
  const candidates = getRatsSeasonCandidates(now).slice(0, 3);
  const probes = await Promise.all(
    candidates.map(async (season): Promise<SeasonProbe> => {
      try {
        return {
          season,
          events: await fetchBartlettSchedule(season.slug),
          error: null,
        };
      } catch (error) {
        return {
          season,
          events: [],
          error: error instanceof Error ? error : new Error("Schedule request failed."),
        };
      }
    }),
  );

  const successfulProbes = probes.filter((probe) => !probe.error);

  if (successfulProbes.length === 0) {
    throw new Error("The league schedule service is temporarily unavailable.");
  }

  const seasonsWithUpcomingFixtures = successfulProbes
    .map((probe) => ({ ...probe, nextFixtureAt: getNextScheduleTimestamp(probe.events, now) }))
    .filter(
      (probe): probe is SeasonProbe & { nextFixtureAt: number } =>
        typeof probe.nextFixtureAt === "number",
    )
    .sort(
      (a, b) => a.nextFixtureAt - b.nextFixtureAt || b.season.ordinal - a.season.ordinal,
    );

  if (seasonsWithUpcomingFixtures[0]) {
    return {
      season: seasonsWithUpcomingFixtures[0].season,
      events: seasonsWithUpcomingFixtures[0].events,
    };
  }

  const mostRecentCompletedSeason = successfulProbes
    .filter((probe) => probe.events.length > 0)
    .sort((a, b) => b.season.ordinal - a.season.ordinal)[0];

  if (mostRecentCompletedSeason) {
    return {
      season: mostRecentCompletedSeason.season,
      events: mostRecentCompletedSeason.events,
    };
  }

  return {
    season: currentSeason,
    events: [],
  };
}
