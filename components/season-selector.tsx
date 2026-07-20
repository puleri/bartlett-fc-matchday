"use client";

import type { SeasonName } from "@/lib/mock-data";

type SeasonSelectorProps = {
  seasons: SeasonName[];
  selectedSeason: SeasonName;
  onSeasonChange: (season: SeasonName) => void;
};

export function SeasonSelector({
  seasons,
  selectedSeason,
  onSeasonChange,
}: SeasonSelectorProps) {
  return (
    <label className="flex w-full flex-col gap-2 sm:max-w-xs">
      <span className="text-xs font-black uppercase tracking-[0.16em] text-black/55">
        View Season
      </span>
      <select
        value={selectedSeason}
        onChange={(event) => onSeasonChange(event.target.value as SeasonName)}
        className="min-h-11 rounded-sm border border-black/15 bg-white px-3 py-2 text-sm font-black text-brand-black shadow-sm outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25"
      >
        {seasons.map((season) => (
          <option key={season} value={season}>
            {season}
          </option>
        ))}
      </select>
    </label>
  );
}
