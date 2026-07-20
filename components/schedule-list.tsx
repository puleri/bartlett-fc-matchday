import type { BartlettScheduleEvent } from "@/lib/rats-schedule";
import { isScheduleEventPast } from "@/lib/rats-schedule";

type ScheduleListProps = {
  events: BartlettScheduleEvent[];
  currentEventId?: string | null;
  statusLabel: string;
  errorMessage?: string | null;
};

export function ScheduleList({
  events,
  currentEventId,
  statusLabel,
  errorMessage,
}: ScheduleListProps) {
  return (
    <section
      id="schedule"
      className="mt-5 overflow-hidden rounded-[8px] border border-white/10 bg-white text-brand-black shadow-sm"
      aria-labelledby="schedule-heading"
    >
      <div className="flex flex-col gap-2 border-b border-black/10 px-5 py-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-brand-blue">
            Bartlett Schedule
          </p>
          <h2 id="schedule-heading" className="mt-1 text-2xl font-black tracking-tight">
            Summer 2026
          </h2>
        </div>
        <p className="text-sm font-bold text-black/60">{statusLabel}</p>
      </div>

      {errorMessage ? (
        <p className="border-b border-amber-300 bg-amber-50 px-5 py-3 text-sm font-semibold text-amber-900">
          Showing cached or local schedule data. Live refresh failed: {errorMessage}
        </p>
      ) : null}

      {events.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-[760px] w-full border-collapse text-left">
            <caption className="sr-only">Bartlett Bartlett Bartlett Summer 2026 schedule</caption>
            <thead className="bg-brand-black text-white">
              <tr>
                {["Date", "Opponent", "Home/Away", "Location", "Kit", "Status"].map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="whitespace-nowrap px-4 py-3 text-xs font-black uppercase tracking-[0.12em]"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {events.map((event) => {
                const isCurrent = event.id === currentEventId;
                const isPast = isScheduleEventPast(event);
                const rowStatus = getRowStatus(event, isCurrent, isPast);

                return (
                  <tr
                    key={event.id}
                    className={
                      isCurrent
                        ? "border-l-4 border-brand-blue bg-brand-ice"
                        : isPast
                          ? "border-l-4 border-transparent bg-white text-black/50"
                          : "border-l-4 border-transparent bg-white"
                    }
                  >
                    <td className="whitespace-nowrap px-4 py-4 text-sm font-black">
                      {event.dateTimeLabel}
                    </td>
                    <th scope="row" className="px-4 py-4 text-sm font-black">
                      {event.type === "bye" ? "BYE" : event.opponent}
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
                            ? "inline-flex rounded-sm bg-brand-blue px-2.5 py-1 text-xs font-black uppercase tracking-[0.12em] text-white"
                            : "inline-flex rounded-sm bg-black/5 px-2.5 py-1 text-xs font-black uppercase tracking-[0.12em] text-black/60"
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
        <p className="px-5 py-5 text-sm font-semibold text-black/60">Loading Bartlett schedule...</p>
      )}
    </section>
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
