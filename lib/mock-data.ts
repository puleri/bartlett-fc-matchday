export type Match = {
  status?: "game" | "bye" | "between-seasons" | "unavailable" | "loading";
  eyebrow?: string;
  headline?: string;
  opponent: string;
  dateTime: string;
  location: string;
  homeAway: "Home" | "Away" | "BYE" | "Break" | "Update";
  kickoffWindow: string;
  note: string;
  formLine: string;
};

export type StandingTeam = {
  position: number;
  team: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
};

export const currentMatch: Match = {
  opponent: "Oak Ridge Athletic",
  dateTime: "Saturday, July 18 - 7:30 PM",
  location: "Bartlett Community Stadium",
  homeAway: "Home",
  kickoffWindow: "Gates 6:45 PM",
  note: "Bartlett FC enters the weekend chasing the top spot against a compact Oak Ridge side that has conceded just once in its last two matches.",
  formLine: "W-W-D",
};

export const nextMatch: Match = {
  opponent: "Northside United",
  dateTime: "Saturday, July 25 - 6:00 PM",
  location: "Northside Sports Park",
  homeAway: "Away",
  kickoffWindow: "Travel 4:45 PM",
  note: "A road test against a fast-starting Northside group.",
  formLine: "Road Match",
};

export const standings: StandingTeam[] = [
  {
    position: 1,
    team: "River City SC",
    played: 8,
    wins: 6,
    draws: 1,
    losses: 1,
    goalsFor: 21,
    goalsAgainst: 9,
    goalDifference: 12,
    points: 19,
  },
  {
    position: 2,
    team: "Bartlett FC",
    played: 8,
    wins: 5,
    draws: 2,
    losses: 1,
    goalsFor: 18,
    goalsAgainst: 8,
    goalDifference: 10,
    points: 17,
  },
  {
    position: 3,
    team: "Oak Ridge Athletic",
    played: 8,
    wins: 5,
    draws: 1,
    losses: 2,
    goalsFor: 15,
    goalsAgainst: 10,
    goalDifference: 5,
    points: 16,
  },
  {
    position: 4,
    team: "Northside United",
    played: 8,
    wins: 4,
    draws: 2,
    losses: 2,
    goalsFor: 16,
    goalsAgainst: 12,
    goalDifference: 4,
    points: 14,
  },
  {
    position: 5,
    team: "Midtown Rovers",
    played: 8,
    wins: 3,
    draws: 2,
    losses: 3,
    goalsFor: 13,
    goalsAgainst: 14,
    goalDifference: -1,
    points: 11,
  },
  {
    position: 6,
    team: "South End FC",
    played: 8,
    wins: 2,
    draws: 2,
    losses: 4,
    goalsFor: 11,
    goalsAgainst: 17,
    goalDifference: -6,
    points: 8,
  },
  {
    position: 7,
    team: "Lakeshore Town",
    played: 8,
    wins: 1,
    draws: 3,
    losses: 4,
    goalsFor: 9,
    goalsAgainst: 16,
    goalDifference: -7,
    points: 6,
  },
  {
    position: 8,
    team: "Cedar Valley FC",
    played: 8,
    wins: 1,
    draws: 1,
    losses: 6,
    goalsFor: 8,
    goalsAgainst: 25,
    goalDifference: -17,
    points: 4,
  },
];
