import type { MatchdaySourceStatus } from "@/components/rats-matchday-provider";
import type { StandingTeam } from "@/lib/mock-data";

type StandingsTableProps = {
  teams: StandingTeam[];
  seasonLabel: string;
  status: MatchdaySourceStatus;
  statsUnavailable?: boolean;
  highlightedTeamNames?: string[];
};

export function StandingsTable({
  teams,
  seasonLabel,
  status,
  statsUnavailable = false,
  highlightedTeamNames = ["Bartlett FC"],
}: StandingsTableProps) {
  const highlightedTeams = new Set(highlightedTeamNames.map((team) => team.toLowerCase()));

  if (teams.length === 0) {
    return <StandingsEmptyState status={status} seasonLabel={seasonLabel} />;
  }

  return (
    <div className="overflow-hidden border-2 border-brand-black bg-white shadow-hard-gold">
      <div className="overflow-x-auto">
        <table className="min-w-[860px] w-full border-collapse text-left">
          <caption className="sr-only">{seasonLabel} league standings</caption>
          <thead className="border-b-2 border-brand-black bg-brand-blue text-white">
            <tr>
              {[
                "Position",
                "Team",
                "Played",
                "Wins",
                "Draws",
                "Losses",
                "Goals For",
                "Goals Against",
                "Goal Difference",
                "Points",
              ].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="whitespace-nowrap border-r border-white/25 px-4 py-4 text-[10px] font-bold uppercase tracking-[0.14em] last:border-r-0"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-black/20">
            {teams.map((team) => {
              const isHighlighted = highlightedTeams.has(team.team.toLowerCase());

              return (
                <tr
                  key={team.team}
                  className={
                    isHighlighted
                      ? "border-l-[6px] border-brand-gold bg-[#edf3ff]"
                      : "border-l-[6px] border-transparent bg-white even:bg-brand-ice"
                  }
                >
                  <td className="px-4 py-4 text-sm font-bold text-brand-black">
                    {statsUnavailable ? "—" : formatStat(team.position)}
                  </td>
                  <th
                    scope="row"
                    className="whitespace-nowrap px-4 py-4 text-sm font-bold uppercase text-brand-black"
                  >
                    <span className="flex items-center gap-2">
                      {isHighlighted ? (
                        <span className="h-2.5 w-2.5 bg-brand-gold" />
                      ) : null}
                      {team.team}
                    </span>
                  </th>
                  <td className="px-4 py-4 text-sm font-semibold text-black/70">
                    {statsUnavailable ? "—" : formatStat(team.played)}
                  </td>
                  <td className="px-4 py-4 text-sm font-semibold text-black/70">
                    {statsUnavailable ? "—" : formatStat(team.wins)}
                  </td>
                  <td className="px-4 py-4 text-sm font-semibold text-black/70">
                    {statsUnavailable ? "—" : formatStat(team.draws)}
                  </td>
                  <td className="px-4 py-4 text-sm font-semibold text-black/70">
                    {statsUnavailable ? "—" : formatStat(team.losses)}
                  </td>
                  <td className="px-4 py-4 text-sm font-semibold text-black/70">
                    {statsUnavailable ? "—" : formatStat(team.goalsFor)}
                  </td>
                  <td className="px-4 py-4 text-sm font-semibold text-black/70">
                    {statsUnavailable ? "—" : formatStat(team.goalsAgainst)}
                  </td>
                  <td className="px-4 py-4 text-sm font-bold text-brand-black">
                    {statsUnavailable ? "—" : formatGoalDifference(team.goalDifference)}
                  </td>
                  <td className="px-4 py-4 text-sm font-bold text-brand-blue">
                    {statsUnavailable ? "—" : formatStat(team.points)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StandingsEmptyState({
  status,
  seasonLabel,
}: {
  status: MatchdaySourceStatus;
  seasonLabel: string;
}) {
  if (status === "loading") {
    return (
      <div className="border-2 border-brand-black bg-white px-5 py-8 shadow-hard-gold">
        <div className="flex items-center gap-3 text-sm font-semibold text-black/60">
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-brand-blue/25 border-t-brand-blue"
          />
          Checking the latest league table...
        </div>
      </div>
    );
  }

  return (
    <div className="border-2 border-brand-black bg-white px-5 py-8 shadow-hard-gold sm:px-7">
      <p className="text-base font-bold uppercase text-brand-black">
        {status === "error" ? "Standings temporarily unavailable" : `${seasonLabel} table coming soon`}
      </p>
      <p className="mt-1 max-w-2xl text-sm font-medium leading-6 text-black/60">
        {status === "error"
          ? "We could not safely verify the league data, so no broken values are being shown. Please check back shortly."
          : "The league table will appear here once teams and valid results are published."}
      </p>
    </div>
  );
}

function formatStat(value: number) {
  return Number.isFinite(value) ? value : "—";
}

function formatGoalDifference(value: number) {
  if (!Number.isFinite(value)) {
    return "—";
  }

  return value > 0 ? `+${value}` : value;
}
