import { RatsScheduleLoader } from "@/components/rats-schedule-loader";
import { RatsStandingsLoader } from "@/components/rats-standings-loader";
import { SectionCard } from "@/components/section-card";
import {
  currentMatch,
  nextMatch,
  standings,
  teamNotes,
  teamPulse,
  weeklyProps,
} from "@/lib/mock-data";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f5f7fb]">
      <section className="border-b border-black/10 bg-brand-black">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <RatsScheduleLoader
            fallbackCurrentMatch={currentMatch}
            fallbackNextMatch={nextMatch}
          />
        </div>
      </section>

      <section id="standings" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-blue">
              League Table
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-brand-black sm:text-4xl">
              Standings
            </h1>
          </div>
          <p className="max-w-xl text-sm font-medium leading-6 text-black/60">
            Summer 2026 campaign snapshot with Bartlett FC highlighted.
          </p>
        </div>
        <RatsStandingsLoader fallbackTeams={standings} />
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 pb-12 sm:px-6 md:grid-cols-3 lg:px-8">
        <SectionCard
          id="weekly-props"
          eyebrow="Weekly Props"
          title={weeklyProps.title}
          description={weeklyProps.description}
          stat={weeklyProps.stat}
        />
        <SectionCard
          eyebrow="Team Pulse"
          title={teamPulse.title}
          description={teamPulse.description}
          stat={teamPulse.stat}
          dark
        />
        <SectionCard
          eyebrow="Team Notes"
          title={teamNotes.title}
          description={teamNotes.description}
          stat={teamNotes.stat}
        />
      </section>
    </main>
  );
}
