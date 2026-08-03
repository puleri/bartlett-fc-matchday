"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

import type { Match, StandingTeam } from "@/lib/mock-data";
import { discoverBartlettSchedule } from "@/lib/rats-matchday";
import {
  type BartlettScheduleEvent,
  createAwaitingScheduleMatch,
  createRatsScheduleCache,
  createScheduleLoadingMatch,
  createScheduleUnavailableMatch,
  getUpcomingSchedule,
  isRatsScheduleCacheFresh,
  parseRatsScheduleCache,
  RATS_SCHEDULE_STORAGE_KEYS,
} from "@/lib/rats-schedule";
import { getCurrentRatsSeason, parseRatsSeason, type RatsSeason } from "@/lib/rats-season";
import {
  createRatsStandingsCache,
  deriveRatsStandings,
  fetchRatsAggregate,
  getRatsStandingsQuality,
  isRatsStandingsCacheFresh,
  parseRatsStandingsCache,
  RATS_BARTLETT_TEAM_NAME,
  RATS_DIVISION,
  RATS_STORAGE_KEYS,
} from "@/lib/rats-standings";

export type MatchdaySourceStatus = "loading" | "cached" | "fresh" | "empty" | "error";

type RatsMatchdayContextValue = {
  season: RatsSeason;
  events: BartlettScheduleEvent[];
  currentEventId: string | null;
  currentMatch: Match;
  nextMatch: Match | null;
  scheduleStatus: MatchdaySourceStatus;
  scheduleLastUpdated: number | null;
  scheduleError: string | null;
  teams: StandingTeam[];
  standingsStatus: MatchdaySourceStatus;
  standingsLastUpdated: number | null;
  standingsError: string | null;
  dataQualityMessage: string | null;
};

const initialSeason = getCurrentRatsSeason();

const RatsMatchdayContext = createContext<RatsMatchdayContextValue>({
  season: initialSeason,
  events: [],
  currentEventId: null,
  currentMatch: createScheduleLoadingMatch(initialSeason),
  nextMatch: null,
  scheduleStatus: "loading",
  scheduleLastUpdated: null,
  scheduleError: null,
  teams: [],
  standingsStatus: "loading",
  standingsLastUpdated: null,
  standingsError: null,
  dataQualityMessage: null,
});

export function RatsMatchdayProvider({ children }: { children: ReactNode }) {
  const [season, setSeason] = useState(initialSeason);
  const [events, setEvents] = useState<BartlettScheduleEvent[]>([]);
  const [currentEventId, setCurrentEventId] = useState<string | null>(null);
  const [currentMatch, setCurrentMatch] = useState<Match>(createScheduleLoadingMatch(initialSeason));
  const [nextMatch, setNextMatch] = useState<Match | null>(null);
  const [scheduleStatus, setScheduleStatus] = useState<MatchdaySourceStatus>("loading");
  const [scheduleLastUpdated, setScheduleLastUpdated] = useState<number | null>(null);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [teams, setTeams] = useState<StandingTeam[]>([]);
  const [standingsStatus, setStandingsStatus] = useState<MatchdaySourceStatus>("loading");
  const [standingsLastUpdated, setStandingsLastUpdated] = useState<number | null>(null);
  const [standingsError, setStandingsError] = useState<string | null>(null);
  const [dataQualityMessage, setDataQualityMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const cachedSchedule = readCachedSchedule();
    const cachedSeason = parseRatsSeason(cachedSchedule?.season) ?? null;
    const cachedStandings = readCachedStandings();

    if (cachedSchedule && cachedSeason) {
      queueMicrotask(() => {
        if (isMounted) {
          applySchedule(cachedSchedule.events, cachedSeason, cachedSchedule.fetchedAt, "cached");
        }
      });
    }

    if (cachedStandings && (!cachedSeason || cachedStandings.season === cachedSeason.slug)) {
      queueMicrotask(() => {
        if (!isMounted) {
          return;
        }

        setTeams(cachedStandings.teams);
        setStandingsLastUpdated(cachedStandings.fetchedAt);
        setStandingsStatus(cachedStandings.teams.length > 0 ? "cached" : "empty");
        setDataQualityMessage(cachedStandings.dataQualityMessage);
      });
    }

    async function refreshMatchday() {
      let selectedSeason = cachedSeason ?? getCurrentRatsSeason();
      const hasFreshSchedule = Boolean(
        cachedSchedule && cachedSeason && isRatsScheduleCacheFresh(cachedSchedule),
      );

      if (!hasFreshSchedule) {
        try {
          const discovery = await discoverBartlettSchedule();
          selectedSeason = discovery.season;
          const nextCache = createRatsScheduleCache(discovery.events, selectedSeason);
          writeCachedSchedule(nextCache);

          if (!isMounted) {
            return;
          }

          applySchedule(discovery.events, selectedSeason, nextCache.fetchedAt, "fresh");
          setScheduleError(null);
        } catch (error) {
          if (!isMounted) {
            return;
          }

          setScheduleStatus("error");
          setScheduleError(getFriendlyError(error, "Unable to refresh the live schedule."));

          if (!cachedSchedule || !cachedSeason) {
            setSeason(selectedSeason);
            setCurrentMatch(createScheduleUnavailableMatch(selectedSeason));
            setNextMatch(null);
          }
        }
      } else if (cachedSeason) {
        selectedSeason = cachedSeason;
      }

      syncRatsSelectionToStorage(selectedSeason);

      const matchingCachedStandings =
        cachedStandings?.season === selectedSeason.slug ? cachedStandings : null;

      if (matchingCachedStandings && isRatsStandingsCacheFresh(matchingCachedStandings)) {
        return;
      }

      try {
        const aggregate = await fetchRatsAggregate(selectedSeason.slug);
        const freshTeams = deriveRatsStandings(aggregate, RATS_DIVISION);
        const quality = getRatsStandingsQuality(aggregate, RATS_DIVISION);
        const nextCache = createRatsStandingsCache(
          freshTeams,
          selectedSeason,
          quality.message,
        );
        writeCachedStandings(nextCache);

        if (!isMounted) {
          return;
        }

        setTeams(freshTeams);
        setStandingsLastUpdated(nextCache.fetchedAt);
        setStandingsStatus(freshTeams.length > 0 ? "fresh" : "empty");
        setStandingsError(null);
        setDataQualityMessage(quality.message);
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setStandingsStatus("error");
        setStandingsError(getFriendlyError(error, "Unable to refresh the live standings."));

        if (!matchingCachedStandings) {
          setTeams([]);
          setDataQualityMessage(null);
        }
      }
    }

    function applySchedule(
      nextEvents: BartlettScheduleEvent[],
      nextSeason: RatsSeason,
      fetchedAt: number,
      status: MatchdaySourceStatus,
    ) {
      const upcoming =
        nextEvents.length > 0 ? getUpcomingSchedule(nextEvents, nextSeason) : null;

      setSeason(nextSeason);
      setEvents(nextEvents);
      setCurrentEventId(upcoming?.currentEvent?.id ?? null);
      setCurrentMatch(upcoming?.currentMatch ?? createAwaitingScheduleMatch(nextSeason));
      setNextMatch(upcoming?.nextMatch ?? null);
      setScheduleLastUpdated(fetchedAt);
      setScheduleStatus(nextEvents.length > 0 ? status : "empty");
    }

    refreshMatchday();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <RatsMatchdayContext.Provider
      value={{
        season,
        events,
        currentEventId,
        currentMatch,
        nextMatch,
        scheduleStatus,
        scheduleLastUpdated,
        scheduleError,
        teams,
        standingsStatus,
        standingsLastUpdated,
        standingsError,
        dataQualityMessage,
      }}
    >
      {children}
    </RatsMatchdayContext.Provider>
  );
}

export function useRatsMatchday() {
  return useContext(RatsMatchdayContext);
}

function readCachedSchedule() {
  try {
    return parseRatsScheduleCache(localStorage.getItem(RATS_SCHEDULE_STORAGE_KEYS.scheduleCache));
  } catch {
    return null;
  }
}

function writeCachedSchedule(cache: ReturnType<typeof createRatsScheduleCache>) {
  try {
    localStorage.setItem(RATS_SCHEDULE_STORAGE_KEYS.scheduleCache, JSON.stringify(cache));
  } catch {
    // The live view still works when browser storage is unavailable.
  }
}

function readCachedStandings() {
  try {
    return parseRatsStandingsCache(localStorage.getItem(RATS_STORAGE_KEYS.standingsCache));
  } catch {
    return null;
  }
}

function writeCachedStandings(cache: ReturnType<typeof createRatsStandingsCache>) {
  try {
    localStorage.setItem(RATS_STORAGE_KEYS.standingsCache, JSON.stringify(cache));
  } catch {
    // The live view still works when browser storage is unavailable.
  }
}

function syncRatsSelectionToStorage(season: RatsSeason) {
  try {
    localStorage.setItem(RATS_STORAGE_KEYS.season, season.slug);
    localStorage.setItem(RATS_STORAGE_KEYS.division, RATS_DIVISION);
    localStorage.setItem(RATS_STORAGE_KEYS.team, RATS_BARTLETT_TEAM_NAME);
  } catch {
    // Selection keys are a convenience for the source app, not required state.
  }
}

function getFriendlyError(error: unknown, fallback: string) {
  if (!(error instanceof Error)) {
    return fallback;
  }

  if (error.name === "AbortError" || /timed out/i.test(error.message)) {
    return "The league service took too long to respond. We will try again automatically.";
  }

  return fallback;
}
