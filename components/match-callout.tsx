import Link from "next/link";
import Image from "next/image";
import type { Match } from "@/lib/mock-data";

type MatchCalloutProps = {
  match: Match;
  nextMatch?: Match | null;
  ctaHref?: string;
};

export function MatchCallout({ match, nextMatch, ctaHref = "/#standings" }: MatchCalloutProps) {
  return (
    <article className="overflow-hidden rounded-[8px] border border-white/10 bg-white text-brand-black shadow-matchday">
      <div className="grid gap-0 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="relative p-5 sm:p-8">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-brand-blue" />
          <p className="text-xs font-black uppercase tracking-[0.22em] text-brand-blue">
            {match.eyebrow ?? "This Week's Match"}
          </p>
          <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-3xl font-black tracking-tight sm:text-5xl">
                {match.headline ?? getMatchHeadline(match)}
              </h2>
              <p className="mt-3 max-w-2xl text-base font-medium leading-7 text-black/65">
                {match.note}
              </p>
            </div>
            <span className="inline-flex w-fit items-center rounded-sm bg-brand-black px-3 py-2 text-xs font-black uppercase tracking-[0.16em] text-white">
              {match.homeAway}
            </span>
          </div>

          <dl className="mt-7 grid gap-3 sm:grid-cols-3">
            <div className="border-l-4 border-brand-blue bg-brand-ice p-4">
              <dt className="text-xs font-black uppercase tracking-[0.14em] text-black/50">
                Date & Time
              </dt>
              <dd className="mt-1 text-sm font-black text-brand-black">{match.dateTime}</dd>
            </div>
            <div className="border-l-4 border-brand-blue bg-brand-ice p-4">
              <dt className="text-xs font-black uppercase tracking-[0.14em] text-black/50">
                Location
              </dt>
              <dd className="mt-1 text-sm font-black text-brand-black">{match.location}</dd>
            </div>
            <div className="border-l-4 border-brand-blue bg-brand-ice p-4">
              <dt className="text-xs font-black uppercase tracking-[0.14em] text-black/50">
                Kickoff
              </dt>
              <dd className="mt-1 text-sm font-black text-brand-black">{match.kickoffWindow}</dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href={ctaHref}
              className="inline-flex min-h-11 items-center justify-center rounded-sm bg-brand-blue px-5 py-3 text-sm font-black uppercase tracking-[0.08em] text-white transition hover:bg-[#064ab8] focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2"
            >
              View Match Details
            </Link>
            <p className="text-sm font-bold text-black/60">
              {getNextMatchLine(nextMatch)}
            </p>
          </div>
        </div>

        <div className="relative min-h-56 overflow-hidden bg-brand-blue p-5 text-white sm:p-8">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute left-8 top-8 h-36 w-36 rounded-full border-8 border-white" />
            <div className="absolute bottom-8 right-8 h-44 w-44 rounded-full border-8 border-white" />
            <div className="absolute left-1/2 top-0 h-full w-px bg-white" />
            <div className="absolute bottom-10 left-10 h-16 w-28 border-4 border-white" />
          </div>
          <div className="relative flex h-full min-h-44 flex-col justify-between">
            <div className="flex items-center justify-between gap-4">
              <Image
                src="/bartlett-fc-crest.svg"
                alt=""
                aria-hidden="true"
                width={64}
                height={64}
                className="h-16 w-16"
              />
              <span className="rounded-sm border border-white/35 px-3 py-2 text-xs font-black uppercase tracking-[0.14em]">
                Matchday Hub
              </span>
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-white/70">
                Form Watch
              </p>
              <p className="mt-2 text-3xl font-black tracking-tight">{match.formLine}</p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function getMatchHeadline(match: Match) {
  if (match.status === "bye" || match.status === "season-complete") {
    return match.opponent;
  }

  return `Bartlett FC ${match.homeAway === "Away" ? "at" : "vs"} ${match.opponent}`;
}

function getNextMatchLine(nextMatch?: Match | null) {
  if (!nextMatch) {
    return "Next Up: No remaining fixtures on the Summer 2026 schedule.";
  }

  if (nextMatch.status === "bye") {
    return `Next Up: BYE - ${nextMatch.dateTime}`;
  }

  if (nextMatch.status === "season-complete") {
    return "Next Up: No remaining fixtures on the Summer 2026 schedule.";
  }

  return `Next Up: Bartlett FC ${nextMatch.homeAway === "Away" ? "at" : "vs"} ${
    nextMatch.opponent
  } - ${nextMatch.dateTime}`;
}
