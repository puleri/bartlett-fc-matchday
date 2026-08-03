import { RatsScheduleLoader } from "@/components/rats-schedule-loader";
import { RatsStandingsLoader } from "@/components/rats-standings-loader";
import { RatsMatchdayProvider } from "@/components/rats-matchday-provider";

export default function Home() {
  return (
    <RatsMatchdayProvider>
      <main className="min-h-screen bg-brand-paper">
        <section className="retro-grid border-b-2 border-brand-black">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.28em] text-brand-blue">
                  Club dispatch
                </p>
                <h1 className="mt-2 text-4xl font-bold uppercase leading-none tracking-[-0.05em] text-brand-black sm:text-6xl">
                  Matchday <span className="text-brand-blue">info.</span>
                </h1>
              </div>
              <div className="flex items-center gap-3 border-y-2 border-brand-black py-2 text-xs font-bold uppercase tracking-[0.18em]">
                <span className="h-2.5 w-2.5 bg-brand-gold" aria-hidden="true" />
                Fixtures · Kickoff · Table
              </div>
            </div>
            <RatsScheduleLoader />
          </div>
        </section>

        <section id="standings" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="mb-6 grid gap-5 border-b-2 border-brand-black pb-5 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-brand-blue">
                League ledger · Current campaign
              </p>
              <h2 className="mt-2 text-4xl font-bold uppercase leading-none tracking-[-0.05em] text-brand-black sm:text-5xl">
                Standings
              </h2>
            </div>
            <p className="max-w-md text-sm font-semibold leading-6 text-black/60">
              The verified campaign snapshot. Bartlett FC is marked in club blue.
            </p>
          </div>
          <RatsStandingsLoader />
        </section>

        <footer className="border-t-2 border-brand-black bg-brand-blue text-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs font-bold uppercase tracking-[0.2em] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>Bartlett Bartlett Bartlett Football Club · Matchday</p>
            <p className="text-white/65">Blue / Since 2019</p>
          </div>
        </footer>
      </main>
    </RatsMatchdayProvider>
  );
}
