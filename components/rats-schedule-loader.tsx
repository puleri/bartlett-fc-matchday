"use client";

import { useEffect, useState } from "react";

import { MatchCallout } from "@/components/match-callout";
import { ScheduleList } from "@/components/schedule-list";
import type { Match } from "@/lib/mock-data";
import {
  type BartlettScheduleEvent,
  createRatsScheduleCache,
  fetchBartlettSchedule,
  getUpcomingSchedule,
  isRatsScheduleCacheFresh,
  parseRatsScheduleCache,
  RATS_SCHEDULE_STORAGE_KEYS,
} from "@/lib/rats-schedule";

type RatsScheduleLoaderProps = {
  fallbackCurrentMatch: Match;
  fallbackNextMatch: Match;
};

type ScheduleStatus = "loading" | "cached" | "fresh" | "error";

export function RatsScheduleLoader({
  fallbackCurrentMatch,
  fallbackNextMatch,
}: RatsScheduleLoaderProps) {
  const [events, setEvents] = useState<BartlettScheduleEvent[]>([]);
  const [currentEventId, setCurrentEventId] = useState<string | null>(null);
  const [currentMatch, setCurrentMatch] = useState(fallbackCurrentMatch);
  const [nextMatch, setNextMatch] = useState<Match | null>(fallbackNextMatch);
  const [status, setStatus] = useState<ScheduleStatus>("loading");
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    function applySchedule(
      nextEvents: BartlettScheduleEvent[],
      fetchedAt: number,
      nextStatus: ScheduleStatus,
    ) {
      const upcoming = getUpcomingSchedule(nextEvents);

      setEvents(nextEvents);
      setCurrentEventId(upcoming.currentEvent?.id ?? null);
      setCurrentMatch(upcoming.currentMatch);
      setNextMatch(upcoming.nextMatch);
      setLastUpdated(fetchedAt);
      setStatus(nextStatus);
    }

    const cached = readCachedSchedule();

    if (cached) {
      queueMicrotask(() => {
        if (!isMounted) {
          return;
        }

        applySchedule(cached.events, cached.fetchedAt, "cached");
      });
    }

    if (cached && isRatsScheduleCacheFresh(cached)) {
      return () => {
        isMounted = false;
      };
    }

    async function loadSchedule() {
      try {
        const freshEvents = await fetchBartlettSchedule();

        if (freshEvents.length === 0) {
          throw new Error("No Bartlett schedule rows were returned.");
        }

        const nextCache = createRatsScheduleCache(freshEvents);
        writeCachedSchedule(nextCache);

        if (!isMounted) {
          return;
        }

        applySchedule(freshEvents, nextCache.fetchedAt, "fresh");
        setErrorMessage(null);
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setStatus("error");
        setErrorMessage(error instanceof Error ? error.message : "Unable to refresh schedule.");
      }
    }

    loadSchedule();

    return () => {
      isMounted = false;
    };
  }, [fallbackCurrentMatch, fallbackNextMatch]);

  return (
    <>
      <MatchCallout match={currentMatch} nextMatch={nextMatch} ctaHref="/#schedule" />
      <ScheduleList
        events={events}
        currentEventId={currentEventId}
        statusLabel={getScheduleStatusLabel(status, lastUpdated)}
        errorMessage={errorMessage}
      />
    </>
  );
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
    // Ignore storage quota/privacy failures; the live schedule can still render.
  }
}

function getScheduleStatusLabel(status: ScheduleStatus, lastUpdated: number | null) {
  if (status === "loading") {
    return "Loading latest schedule...";
  }

  if (status === "error") {
    return lastUpdated ? `Last cached ${formatLastUpdated(lastUpdated)}` : "Using local fallback";
  }

  if (!lastUpdated) {
    return status === "fresh" ? "Synced just now" : "Using cached schedule";
  }

  return `${status === "fresh" ? "Synced" : "Cached"} ${formatLastUpdated(lastUpdated)}`;
}

function formatLastUpdated(value: number) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}
