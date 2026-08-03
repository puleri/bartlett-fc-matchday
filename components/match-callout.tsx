import Link from "next/link";
import Image from "next/image";
import type { Match } from "@/lib/mock-data";

type MatchCalloutProps = {
  match: Match;
  nextMatch?: Match | null;
  seasonLabel?: string;
  nextSeasonLabel?: string;
  ctaHref?: string;
};

export function MatchCallout({
  match,
  nextMatch,
  seasonLabel = "the current season",
  nextSeasonLabel = "the next season",
  ctaHref = "/#standings",
}: MatchCalloutProps) {
  return (
    <article
      aria-live="polite"
      className="overflow-hidden border-2 border-brand-black bg-white text-brand-black shadow-matchday"
    >
      <div className="grid gap-0 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="relative p-5 sm:p-7 lg:p-9">
          <div className="absolute inset-x-0 top-0 h-2 bg-brand-gold" />
          <div className="mt-2 flex items-center gap-3">
            <span className="bg-brand-black px-2 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white">
              No. 01
            </span>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-brand-blue">
              {match.eyebrow ?? "This Week's Match"}
            </p>
          </div>
          <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="max-w-4xl text-4xl font-bold uppercase leading-[0.92] tracking-[-0.055em] sm:text-6xl">
                {match.headline ?? getMatchHeadline(match)}
              </h2>
              <p className="mt-5 max-w-2xl text-base font-semibold leading-7 text-black/65">
                {match.note}
              </p>
            </div>
            <span className="inline-flex w-fit shrink-0 border-2 border-brand-black bg-brand-gold px-3 py-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-black">
              {match.homeAway}
            </span>
          </div>

          <dl className="mt-8 border-y-2 border-brand-black sm:grid sm:grid-cols-3 sm:divide-x-2 sm:divide-brand-black">
            <div className="border-b border-black/20 px-1 py-4 sm:border-b-0 sm:px-4 sm:first:pl-0">
              <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-blue">
                Date & Time
              </dt>
              <dd className="mt-2 text-sm font-bold text-brand-black">{match.dateTime}</dd>
            </div>
            <div className="border-b border-black/20 px-1 py-4 sm:border-b-0 sm:px-4">
              <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-blue">
                Location
              </dt>
              <dd className="mt-2 text-sm font-bold text-brand-black">{match.location}</dd>
            </div>
            <div className="px-1 py-4 sm:px-4 sm:last:pr-0">
              <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-blue">
                Kickoff
              </dt>
              <dd className="mt-2 text-sm font-bold text-brand-black">{match.kickoffWindow}</dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Link
              href={ctaHref}
              className="inline-flex min-h-12 items-center justify-center border-2 border-brand-black bg-brand-blue px-5 py-3 text-sm font-bold uppercase tracking-[0.12em] text-white shadow-[4px_4px_0_#151610] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#151610] focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2"
            >
              {getCtaLabel(match)}
            </Link>
            <p className="text-xs font-bold uppercase leading-5 tracking-[0.08em] text-black/55">
              {getNextMatchLine(nextMatch, seasonLabel, nextSeasonLabel)}
            </p>
          </div>
        </div>

        <div className="retro-dots relative min-h-72 overflow-hidden border-t-2 border-brand-black bg-brand-blue p-5 text-white sm:p-7 lg:border-l-2 lg:border-t-0">
          <div className="absolute inset-y-0 left-1/2 w-px bg-white/25" />
          <div className="absolute -right-24 top-14 h-48 w-48 rounded-full border border-white/30" />
          <div className="relative flex h-full min-h-64 flex-col justify-between">
            <div className="flex items-center justify-between gap-4 border-b border-white/45 pb-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/70">
                Club coat of arms
              </span>
              <span className="text-xs font-bold tracking-[0.18em] text-brand-gold">2019</span>
            </div>
            <div className="my-5 flex flex-1 items-center justify-center">
              <div className="border-2 border-brand-black bg-brand-gold p-4 shadow-[5px_5px_0_#151610]">
                <Image
                  src="/bartlett-fc-coat-of-arms.svg"
                  alt="Bartlett FC coat of arms"
                  width={245}
                  height={208}
                  className="h-48 w-auto sm:h-56 lg:h-48"
                />
              </div>
            </div>
            <div className="flex items-end justify-between gap-4 border-t border-white/45 pt-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/65">
                Form watch
              </p>
              <p className="text-2xl font-bold tracking-[-0.04em] text-white">{match.formLine}</p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function getMatchHeadline(match: Match) {
  if (
    match.status === "bye" ||
    match.status === "between-seasons" ||
    match.status === "unavailable" ||
    match.status === "loading"
  ) {
    return match.opponent;
  }

  return `Bartlett FC ${match.homeAway === "Away" ? "at" : "vs"} ${match.opponent}`;
}

function getCtaLabel(match: Match) {
  if (match.status === "between-seasons" || match.status === "unavailable") {
    return "View Schedule Status";
  }

  if (match.status === "loading") {
    return "View Schedule";
  }

  return "View Match Details";
}

function getNextMatchLine(
  nextMatch: Match | null | undefined,
  seasonLabel: string,
  nextSeasonLabel: string,
) {
  if (!nextMatch) {
    return `Schedule watch: ${seasonLabel} · Next release: ${nextSeasonLabel}`;
  }

  if (nextMatch.status === "bye") {
    return `Next Up: BYE - ${nextMatch.dateTime}`;
  }

  if (
    nextMatch.status === "between-seasons" ||
    nextMatch.status === "unavailable" ||
    nextMatch.status === "loading"
  ) {
    return `Next Up: Waiting for ${nextSeasonLabel} fixtures.`;
  }

  return `Next Up: Bartlett FC ${nextMatch.homeAway === "Away" ? "at" : "vs"} ${
    nextMatch.opponent
  } - ${nextMatch.dateTime}`;
}
