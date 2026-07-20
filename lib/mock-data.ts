export type Match = {
  status?: "game" | "bye" | "season-complete";
  eyebrow?: string;
  headline?: string;
  opponent: string;
  dateTime: string;
  location: string;
  homeAway: "Home" | "Away" | "BYE" | "Season";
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

export type SeasonName = "Summer 2026" | "Spring 2026" | "Winter 2025" | "Fall 2025";

export type Player = {
  name: string;
  position: string;
  number?: number;
  tags: string[];
  note?: string;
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

export const seasonOptions: SeasonName[] = [
  "Summer 2026",
  "Spring 2026",
  "Winter 2025",
  "Fall 2025",
];

export const rosterBySeason: Record<SeasonName, Player[]> = {
  "Summer 2026": [
    {
      name: "Marcus Reed",
      position: "Goalkeeper",
      number: 1,
      tags: ["Keeper"],
      note: "Commands the box and starts the counter quickly.",
    },
    {
      name: "Evan Brooks",
      position: "Center Back",
      number: 4,
      tags: ["Captain", "Defender"],
      note: "Sets the defensive line and wins the first header.",
    },
    {
      name: "Daniel Cho",
      position: "Fullback",
      number: 2,
      tags: ["Defender"],
      note: "Known for late overlaps and recovery speed.",
    },
    {
      name: "Andre Wallace",
      position: "Midfielder",
      number: 8,
      tags: ["Midfielder"],
      note: "Keeps possession moving through pressure.",
    },
    {
      name: "Luis Navarro",
      position: "Winger",
      number: 11,
      tags: ["Forward"],
      note: "Direct runner who stretches the right side.",
    },
    {
      name: "Tyler Grant",
      position: "Striker",
      number: 9,
      tags: ["Forward"],
      note: "Leads the press and attacks near-post service.",
    },
  ],
  "Spring 2026": [
    {
      name: "Marcus Reed",
      position: "Goalkeeper",
      number: 1,
      tags: ["Keeper"],
    },
    {
      name: "Evan Brooks",
      position: "Center Back",
      number: 4,
      tags: ["Captain", "Defender"],
    },
    {
      name: "Noah Price",
      position: "Center Back",
      number: 5,
      tags: ["Defender"],
      note: "Aerial specialist on both boxes.",
    },
    {
      name: "Andre Wallace",
      position: "Midfielder",
      number: 8,
      tags: ["Midfielder"],
    },
    {
      name: "Caleb Young",
      position: "Midfielder",
      number: 14,
      tags: ["Midfielder"],
      note: "Reliable two-way engine.",
    },
    {
      name: "Tyler Grant",
      position: "Striker",
      number: 9,
      tags: ["Forward"],
    },
  ],
  "Winter 2025": [
    {
      name: "Owen Foster",
      position: "Goalkeeper",
      number: 30,
      tags: ["Keeper"],
      note: "Penalty stop in the semifinal kept the season alive.",
    },
    {
      name: "Evan Brooks",
      position: "Center Back",
      number: 4,
      tags: ["Captain", "Defender"],
    },
    {
      name: "Daniel Cho",
      position: "Fullback",
      number: 2,
      tags: ["Defender"],
    },
    {
      name: "Mason Ellis",
      position: "Midfielder",
      number: 6,
      tags: ["Midfielder"],
      note: "Deep distributor with a calm first touch.",
    },
    {
      name: "Luis Navarro",
      position: "Winger",
      number: 11,
      tags: ["Forward"],
    },
    {
      name: "Jordan Miles",
      position: "Forward",
      number: 17,
      tags: ["Forward"],
    },
  ],
  "Fall 2025": [
    {
      name: "Owen Foster",
      position: "Goalkeeper",
      number: 30,
      tags: ["Keeper"],
    },
    {
      name: "Noah Price",
      position: "Center Back",
      number: 5,
      tags: ["Defender"],
    },
    {
      name: "Isaac Hart",
      position: "Fullback",
      number: 3,
      tags: ["Defender"],
      note: "Left-footed outlet on switches of play.",
    },
    {
      name: "Mason Ellis",
      position: "Midfielder",
      number: 6,
      tags: ["Captain", "Midfielder"],
    },
    {
      name: "Caleb Young",
      position: "Midfielder",
      number: 14,
      tags: ["Midfielder"],
    },
    {
      name: "Jordan Miles",
      position: "Forward",
      number: 17,
      tags: ["Forward"],
      note: "Finished as the fall squad's leading scorer.",
    },
  ],
};

export const weeklyProps = {
  title: "Prediction Board",
  description: "Mock space for weekly picks, player props, and match scorelines.",
  stat: "Soon",
};

export const teamPulse = {
  title: "Form & Availability",
  description: "A future snapshot for player availability, recent form, and training notes.",
  stat: "Live",
};

export const teamNotes = {
  title: "Club Bulletin",
  description: "Announcements, schedule reminders, and internal team updates will land here.",
  stat: "3 Notes",
};
