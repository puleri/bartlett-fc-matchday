import { RosterGrid } from "@/components/roster-grid";
import { rosterBySeason, seasonOptions } from "@/lib/mock-data";

export default function RosterPage() {
  return (
    <main className="min-h-screen bg-[#f5f7fb]">
      <section className="border-b border-black/10 bg-brand-black">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-white/60">
            Club Squad
          </p>
          <div className="mt-3 max-w-3xl">
            <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl">
              Roster
            </h1>
            <p className="mt-4 text-base font-medium leading-7 text-white/70">
              Current season group and previous squads for Bartlett FC.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <RosterGrid seasons={seasonOptions} rosters={rosterBySeason} />
      </section>
    </main>
  );
}
