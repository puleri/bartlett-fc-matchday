import type { MatchdaySourceStatus } from "@/components/rats-matchday-provider";
import type { BartlettScheduleEvent } from "@/lib/rats-schedule";
import { isScheduleEventPast } from "@/lib/rats-schedule";
import type { RatsSeason } from "@/lib/rats-season";

type ScheduleListProps = {
  events: BartlettScheduleEvent[];
  season: RatsSeason;
  currentEventId?: string | null;
  status: MatchdaySourceStatus;
  statusLabel: string;
  errorMessage?: string | null;
};

export function ScheduleList({
  events,
  season,
  currentEventId,
  status,
  statusLabel,
  errorMessage,
}: ScheduleListProps) {
  return (
    <section
      id="schedule"
      className="mt-7 overflow-hidden border-2 border-brand-black bg-white text-brand-black shadow-hard-blue"
      aria-labelledby="schedule-heading"
    >
      <div className="flex flex-col gap-3 border-b-2 border-brand-black bg-brand-ice px-5 py-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-brand-blue">
            Fixture register · 01
          </p>
          <h2 id="schedule-heading" className="mt-1 text-2xl font-bold uppercase tracking-[-0.035em]">
            {season.label}
          </h2>
        </div>
        <p className="border-l-4 border-brand-gold pl-3 text-xs font-bold uppercase tracking-[0.1em] text-black/55">
          {statusLabel}
        </p>
      </div>

      {errorMessage ? (
        <p className="border-b-2 border-brand-black bg-[#fff2c2] px-5 py-3 text-sm font-semibold text-brand-black">
          {events.length > 0 ? "Showing the last saved schedule. " : "Live schedule unavailable. "}
          {errorMessage}
        </p>
      ) : null}

      {events.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-[760px] w-full border-collapse text-left">
            <caption className="sr-only">
              Bartlett FC {season.label} schedule
            </caption>
            <thead className="border-b-2 border-brand-black bg-brand-blue text-white">
              <tr>
                {["Date", "Opponent", "Home/Away", "Location", "Kit", "Status"].map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="whitespace-nowrap border-r border-white/25 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.16em] last:border-r-0"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-black/20">
              {events.map((event) => {
                const isCurrent = event.id === currentEventId;
                const isPast = isScheduleEventPast(event);
                const rowStatus = getRowStatus(event, isCurrent, isPast);

                return (
                  <tr
                    key={event.id}
                    className={
                      isCurrent
                        ? "border-l-[6px] border-brand-gold bg-[#edf3ff]"
                        : isPast
                          ? "border-l-[6px] border-transparent bg-brand-ice text-black/45"
                          : "border-l-[6px] border-transparent bg-white"
                    }
                  >
                    <td className="whitespace-nowrap px-4 py-4 text-sm font-bold">
                      {event.dateTimeLabel}
                    </td>
                    <th scope="row" className="px-4 py-4 text-sm font-bold uppercase tracking-[-0.01em]">
                      {event.type === "bye" ? "BYE" : event.opponent || "Opponent TBD"}
                    </th>
                    <td className="px-4 py-4 text-sm font-semibold text-black/70">
                      {event.type === "bye" ? "-" : event.homeAway}
                    </td>
                    <td className="px-4 py-4 text-sm font-semibold text-black/70">
                      {event.type === "bye" ? "No fixture scheduled" : event.location || "TBD"}
                    </td>
                    <td className="px-4 py-4 text-sm font-semibold text-black/70">
                      {event.type === "bye" ? "Rest week" : event.shirtColor || "TBD"}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={
                          isCurrent
                            ? "inline-flex border border-brand-black bg-brand-gold px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-black"
                            : "inline-flex border border-black/20 bg-brand-ice px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-black/60"
                        }
                      >
                        {rowStatus}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <ScheduleEmptyState status={status} season={season} />
      )}
    </section>
  );
}

function ScheduleEmptyState({
  status,
  season,
}: {
  status: MatchdaySourceStatus;
  season: RatsSeason;
}) {
  if (status === "loading") {
    return (
      <div className="flex items-center gap-3 px-5 py-7 text-sm font-semibold text-black/60">
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-brand-blue/25 border-t-brand-blue"
        />
        Checking the latest Bartlett FC schedule...
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="px-5 py-8">
        <p className="text-base font-bold uppercase text-brand-black">Fixtures temporarily unavailable</p>
        <p className="mt-1 max-w-2xl text-sm font-medium leading-6 text-black/60">
          We could not verify the schedule right now. The page will check the league source again on
          your next visit.
        </p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden bg-brand-ice px-5 py-8 sm:px-7">
      <div
        aria-hidden="true"
        className="absolute -right-10 -top-16 h-44 w-44 rounded-full border-[28px] border-brand-gold/15"
      />
      <div className="relative max-w-2xl">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-blue">
          Schedule watch
        </p>
        <p className="mt-2 text-xl font-bold uppercase tracking-[-0.03em] text-brand-black">
          Waiting for {season.label} fixtures
        </p>
        <p className="mt-2 text-sm font-medium leading-6 text-black/65">
          The league has not posted Bartlett FC&apos;s next schedule yet. No action is needed—this
          matchday hub checks for new fixtures automatically.
        </p>
      </div>
    </div>
  );
}

function getRowStatus(event: BartlettScheduleEvent, isCurrent: boolean, isPast: boolean) {
  if (isCurrent) {
    return event.type === "bye" ? "This Week BYE" : "This Week";
  }

  if (isPast) {
    return event.type === "bye" ? "Past BYE" : "Played";
  }

  return event.type === "bye" ? "BYE" : "Upcoming";
}
