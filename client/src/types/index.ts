export type Team = {
  id: string;
  code: string;
  name: string;
  titles: number;
  record: string;
  points: number;
  captain: string;
  headCoach: string;
  homeGround: string;
  wins?: number;
  losses?: number;
};

export type NotificationDetail = {
  label: string;
  value: string;
};

export type Notification = {
  id: string;
  teamCode: string;
  title: string;
  description: string;
  time: string;
  unread: boolean;
  details?: NotificationDetail[];
};

export type Score = {
  status: string;
  match: string;
  battingTeam: string;
  runs: number;
  wickets: number;
  overs: string;
  totalOvers?: number;
  runRate: string;
  target?: number;
  recentBalls: string[];
  batters: {
    name: string;
    runs: number;
    balls: number;
    strikeRate: string;
    isOnStrike?: boolean;
  }[];
  bowlers: {
    name: string;
    overs: string;
    maidens: number;
    runs: number;
    wickets: number;
    economy: string;
  }[];
};

export type DashboardData = {
  user: { username: string };
  followedTeams: Team[];
  discoverTeams: Team[];
  notifications: Notification[];
  score: Score;
  titleCounts: { code: string; count: number }[];
  seasonRecords: {
    code: string;
    wins: number;
    losses: number;
    points: number;
  }[];
};
