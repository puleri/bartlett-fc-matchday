export const RATS_SEASON_NAMES = ["winter", "spring", "summer", "fall"] as const;

export type RatsSeasonName = (typeof RATS_SEASON_NAMES)[number];

export type RatsSeason = {
  slug: string;
  label: string;
  name: RatsSeasonName;
  year: number;
  ordinal: number;
};

const SEASONS_PER_YEAR = RATS_SEASON_NAMES.length;

export function getCurrentRatsSeason(now = new Date()): RatsSeason {
  const month = now.getMonth();
  const name: RatsSeasonName =
    month <= 1 ? "winter" : month <= 4 ? "spring" : month <= 7 ? "summer" : "fall";

  return createRatsSeason(name, now.getFullYear());
}

export function getRatsSeasonCandidates(now = new Date(), lookback = 5): RatsSeason[] {
  const current = getCurrentRatsSeason(now);

  return [
    shiftRatsSeason(current, 1),
    current,
    ...Array.from({ length: lookback }, (_, index) => shiftRatsSeason(current, -(index + 1))),
  ];
}

export function getNextRatsSeason(season: RatsSeason) {
  return shiftRatsSeason(season, 1);
}

export function parseRatsSeason(value: unknown): RatsSeason | null {
  if (typeof value !== "string") {
    return null;
  }

  const match = value.toLowerCase().match(/^(winter|spring|summer|fall)-(\d{4})$/);

  if (!match) {
    return null;
  }

  const year = Number(match[2]);

  if (!Number.isInteger(year) || year < 2000 || year > 9999) {
    return null;
  }

  return createRatsSeason(match[1] as RatsSeasonName, year);
}

export function shiftRatsSeason(season: RatsSeason, amount: number): RatsSeason {
  const ordinal = season.ordinal + amount;
  const year = Math.floor(ordinal / SEASONS_PER_YEAR);
  const seasonIndex = ((ordinal % SEASONS_PER_YEAR) + SEASONS_PER_YEAR) % SEASONS_PER_YEAR;

  return createRatsSeason(RATS_SEASON_NAMES[seasonIndex], year);
}

function createRatsSeason(name: RatsSeasonName, year: number): RatsSeason {
  const seasonIndex = RATS_SEASON_NAMES.indexOf(name);
  const normalizedName = `${name.charAt(0).toUpperCase()}${name.slice(1)}`;

  return {
    slug: `${name}-${year}`,
    label: `${normalizedName} ${year}`,
    name,
    year,
    ordinal: year * SEASONS_PER_YEAR + seasonIndex,
  };
}
