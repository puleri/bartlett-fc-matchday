import type { StandingTeam } from "@/lib/mock-data";

type StandingsTableProps = {
  teams: StandingTeam[];
  highlightedTeamNames?: string[];
};

export function StandingsTable({
  teams,
  highlightedTeamNames = ["Bartlett FC"],
}: StandingsTableProps) {
  const highlightedTeams = new Set(highlightedTeamNames.map((team) => team.toLowerCase()));

  return (
    <div className="overflow-hidden rounded-[8px] border border-black/10 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-[860px] w-full border-collapse text-left">
          <caption className="sr-only">Summer 2026 league standings</caption>
          <thead className="bg-brand-black text-white">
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
                  className="whitespace-nowrap px-4 py-4 text-xs font-black uppercase tracking-[0.12em]"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {teams.map((team) => {
              const isHighlighted = highlightedTeams.has(team.team.toLowerCase());

              return (
                <tr
                  key={team.team}
                  className={
                    isHighlighted
                      ? "border-l-4 border-brand-blue bg-brand-ice"
                      : "border-l-4 border-transparent bg-white"
                  }
                >
                  <td className="px-4 py-4 text-sm font-black text-brand-black">
                    {team.position}
                  </td>
                  <th
                    scope="row"
                    className="whitespace-nowrap px-4 py-4 text-sm font-black text-brand-black"
                  >
                    <span className="flex items-center gap-2">
                      {isHighlighted ? (
                        <span className="h-2.5 w-2.5 rounded-full bg-brand-blue" />
                      ) : null}
                      {team.team}
                    </span>
                  </th>
                  <td className="px-4 py-4 text-sm font-semibold text-black/70">
                    {team.played}
                  </td>
                  <td className="px-4 py-4 text-sm font-semibold text-black/70">
                    {team.wins}
                  </td>
                  <td className="px-4 py-4 text-sm font-semibold text-black/70">
                    {team.draws}
                  </td>
                  <td className="px-4 py-4 text-sm font-semibold text-black/70">
                    {team.losses}
                  </td>
                  <td className="px-4 py-4 text-sm font-semibold text-black/70">
                    {team.goalsFor}
                  </td>
                  <td className="px-4 py-4 text-sm font-semibold text-black/70">
                    {team.goalsAgainst}
                  </td>
                  <td className="px-4 py-4 text-sm font-black text-brand-black">
                    {team.goalDifference > 0 ? `+${team.goalDifference}` : team.goalDifference}
                  </td>
                  <td className="px-4 py-4 text-sm font-black text-brand-blue">
                    {team.points}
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
