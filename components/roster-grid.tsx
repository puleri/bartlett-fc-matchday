"use client";

import { useMemo, useState } from "react";
import { SeasonSelector } from "@/components/season-selector";
import type { Player, SeasonName } from "@/lib/mock-data";

type RosterGridProps = {
  seasons: SeasonName[];
  rosters: Record<SeasonName, Player[]>;
};

export function RosterGrid({ seasons, rosters }: RosterGridProps) {
  const [selectedSeason, setSelectedSeason] = useState<SeasonName>(seasons[0]);
  const players = useMemo(() => rosters[selectedSeason] ?? [], [rosters, selectedSeason]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 border-b border-black/10 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.18em] text-brand-blue">
            Current Season
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-brand-black">
            {selectedSeason}
          </h2>
        </div>
        <SeasonSelector
          seasons={seasons}
          selectedSeason={selectedSeason}
          onSeasonChange={setSelectedSeason}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {players.map((player) => (
          <article
            key={`${selectedSeason}-${player.name}`}
            className="rounded-[8px] border border-black/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-blue/35 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="truncate text-xl font-black tracking-tight text-brand-black">
                  {player.name}
                </h3>
                <p className="mt-1 text-sm font-bold uppercase tracking-[0.12em] text-brand-blue">
                  {player.position}
                </p>
              </div>
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm bg-brand-black text-lg font-black text-white">
                {player.number ?? "-"}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {player.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-sm border border-brand-blue/20 bg-brand-ice px-2.5 py-1 text-xs font-black uppercase tracking-[0.1em] text-brand-blue"
                >
                  {tag}
                </span>
              ))}
            </div>

            {player.note ? (
              <p className="mt-5 border-t border-black/10 pt-4 text-sm font-medium leading-6 text-black/60">
                {player.note}
              </p>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}
