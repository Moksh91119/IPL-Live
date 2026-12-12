export interface ApiUser {
  id: string;
  username: string;
  role: "user" | "admin";
}

export interface ApiTeam {
  _id: string;
  name: string;
  short: string;
  captain: string;
  headCoach: string;
  homeGround: string;
  titles: number;
  wins: number;
  losses: number;
  points: number;
}

export interface ApiSubscription {
  _id: string;
  teamId: ApiTeam | string;
  fields: string[];
}

export interface ApiNotification {
  _id: string;
  teamId: string;
  teamName: string;
  type: "team_update";
  title: string;
  changes: {
    field: string;
    oldValue?: unknown;
    newValue?: unknown;
  }[];
  isRead: boolean;
  createdAt: string;
}

export interface ApiMatch {
  _id: string;
  matchName: string;
  battingTeam: string;
  bowlingTeam: string;
  runs: number;
  wickets: number;
  overs: string;
  totalOvers: number;
  batters: {
    name: string;
    runs: number;
    balls: number;
    isOnStrike: boolean;
    isOut: boolean;
  }[];
  bowler: {
    name: string;
    overs: string;
    runsConceded: number;
    wickets: number;
  };
  currentOverBalls: string[];
  status: "live" | "completed";
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}
