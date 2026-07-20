"use client";

import { useEffect, useState } from "react";

import { StandingsTable } from "@/components/standings-table";
import type { StandingTeam } from "@/lib/mock-data";
import {
  createRatsStandingsCache,
  deriveRatsStandings,
  fetchRatsAggregate,
  isRatsStandingsCacheFresh,
  parseRatsStandingsCache,
  RATS_BARTLETT_TEAM_NAME,
  RATS_DIVISION,
  RATS_SEASON,
  RATS_STORAGE_KEYS,
} from "@/lib/rats-standings";

type RatsStandingsLoaderProps = {
  fallbackTeams: StandingTeam[];
};

type StandingsStatus = "loading" | "cached" | "fresh" | "error";

export function RatsStandingsLoader({ fallbackTeams }: RatsStandingsLoaderProps) {
  const [teams, setTeams] = useState(fallbackTeams);
  const [status, setStatus] = useState<StandingsStatus>("loading");
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    syncRatsSelectionToStorage();

    const cached = readCachedStandings();

    if (cached) {
      queueMicrotask(() => {
        if (!isMounted) {
          return;
        }

        setTeams(cached.teams);
        setLastUpdated(cached.fetchedAt);
        setStatus("cached");
      });
    }

    if (cached && isRatsStandingsCacheFresh(cached)) {
      return () => {
        isMounted = false;
      };
    }

    async function loadStandings() {
      try {
        const aggregate = await fetchRatsAggregate(RATS_SEASON);
        const freshTeams = deriveRatsStandings(aggregate, RATS_DIVISION);

        if (freshTeams.length === 0) {
          throw new Error(`No RATS standings found for ${RATS_DIVISION}.`);
        }

        const nextCache = createRatsStandingsCache(freshTeams);
        writeCachedStandings(nextCache);

        if (!isMounted) {
          return;
        }

        setTeams(freshTeams);
        setLastUpdated(nextCache.fetchedAt);
        setStatus("fresh");
        setErrorMessage(null);
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setStatus("error");
        setErrorMessage(error instanceof Error ? error.message : "Unable to refresh standings.");
      }
    }

    loadStandings();

    return () => {
      isMounted = false;
    };
  }, [fallbackTeams]);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-1 rounded-[8px] border border-black/10 bg-white px-4 py-3 text-sm shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="font-black text-brand-black">RATS live standings</p>
        <p className="font-semibold text-black/60">{getStatusLabel(status, lastUpdated)}</p>
      </div>

      {errorMessage ? (
        <p className="rounded-[8px] border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
          Showing cached or local fallback standings. Live refresh failed: {errorMessage}
        </p>
      ) : null}

      <StandingsTable
        teams={teams}
        highlightedTeamNames={["Bartlett FC", RATS_BARTLETT_TEAM_NAME]}
      />
    </div>
  );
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
    // Ignore storage quota/privacy failures; the live table can still render.
  }
}

function syncRatsSelectionToStorage() {
  try {
    localStorage.setItem(RATS_STORAGE_KEYS.season, RATS_SEASON);
    localStorage.setItem(RATS_STORAGE_KEYS.division, RATS_DIVISION);
  } catch {
    // Ignore storage quota/privacy failures; selection keys are only a convenience.
  }
}

function getStatusLabel(status: StandingsStatus, lastUpdated: number | null) {
  if (status === "loading") {
    return "Loading latest table...";
  }

  if (status === "error") {
    return lastUpdated ? `Last cached ${formatLastUpdated(lastUpdated)}` : "Using local fallback";
  }

  if (!lastUpdated) {
    return status === "fresh" ? "Synced just now" : "Using cached table";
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
