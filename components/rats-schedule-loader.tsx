"use client";

import { MatchCallout } from "@/components/match-callout";
import { useRatsMatchday } from "@/components/rats-matchday-provider";
import { ScheduleList } from "@/components/schedule-list";
import { getNextRatsSeason } from "@/lib/rats-season";

export function RatsScheduleLoader() {
  const {
    season,
    events,
    currentEventId,
    currentMatch,
    nextMatch,
    scheduleStatus,
    scheduleLastUpdated,
    scheduleError,
  } = useRatsMatchday();
  const nextSeason = getNextRatsSeason(season);

  return (
    <>
      <MatchCallout
        match={currentMatch}
        nextMatch={nextMatch}
        seasonLabel={season.label}
        nextSeasonLabel={nextSeason.label}
        ctaHref="/#schedule"
      />
      <ScheduleList
        events={events}
        season={season}
        currentEventId={currentEventId}
        status={scheduleStatus}
        statusLabel={getScheduleStatusLabel(scheduleStatus, scheduleLastUpdated)}
        errorMessage={scheduleError}
      />
    </>
  );
}

function getScheduleStatusLabel(status: string, lastUpdated: number | null) {
  if (status === "loading") {
    return "Checking league schedule...";
  }

  if (status === "empty") {
    return "Awaiting league release";
  }

  if (status === "error") {
    return lastUpdated ? `Last saved ${formatLastUpdated(lastUpdated)}` : "Live sync unavailable";
  }

  if (!lastUpdated) {
    return status === "fresh" ? "Synced just now" : "Using saved schedule";
  }

  return `${status === "fresh" ? "Synced" : "Saved"} ${formatLastUpdated(lastUpdated)}`;
}

function formatLastUpdated(value: number) {
  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return "recently";
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}
