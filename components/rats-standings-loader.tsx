"use client";

import { useRatsMatchday } from "@/components/rats-matchday-provider";
import { StandingsTable } from "@/components/standings-table";
import { RATS_BARTLETT_TEAM_NAME } from "@/lib/rats-standings";

export function RatsStandingsLoader() {
  const {
    season,
    teams,
    standingsStatus,
    standingsLastUpdated,
    standingsError,
    dataQualityMessage,
  } = useRatsMatchday();

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 border-2 border-brand-black bg-brand-ice px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="font-bold uppercase tracking-[0.06em] text-brand-black">
          RATS live standings · {season.label}
        </p>
        <p className="text-xs font-bold uppercase tracking-[0.08em] text-black/55">
          {getStatusLabel(standingsStatus, standingsLastUpdated)}
        </p>
      </div>

      {dataQualityMessage ? (
        <div
          role="status"
          className="flex gap-3 border-2 border-brand-blue bg-[#edf3ff] px-4 py-3 text-sm font-semibold leading-6 text-brand-navy"
        >
          <span aria-hidden="true" className="mt-0.5 text-brand-blue">
            ⓘ
          </span>
          <p>
            <strong className="font-bold uppercase">League data update:</strong> {dataQualityMessage}
          </p>
        </div>
      ) : null}

      {standingsError ? (
        <p
          role="status"
          className="border-2 border-brand-gold bg-[#fff2c2] px-4 py-3 text-sm font-semibold text-brand-black"
        >
          {teams.length > 0 ? "Showing the last saved table. " : "The table is temporarily unavailable. "}
          {standingsError}
        </p>
      ) : null}

      <StandingsTable
        teams={teams}
        seasonLabel={season.label}
        status={standingsStatus}
        statsUnavailable={Boolean(
          dataQualityMessage && teams.length > 0 && teams.every((team) => team.played === 0),
        )}
        highlightedTeamNames={["Bartlett FC", RATS_BARTLETT_TEAM_NAME]}
      />
    </div>
  );
}

function getStatusLabel(status: string, lastUpdated: number | null) {
  if (status === "loading") {
    return "Checking latest table...";
  }

  if (status === "empty") {
    return "Table not posted yet";
  }

  if (status === "error") {
    return lastUpdated ? `Last saved ${formatLastUpdated(lastUpdated)}` : "Live sync unavailable";
  }

  if (!lastUpdated) {
    return status === "fresh" ? "Synced just now" : "Using saved table";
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
