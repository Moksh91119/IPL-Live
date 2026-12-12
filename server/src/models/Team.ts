import mongoose, { Schema, Document } from "mongoose";

export const TEAM_FIELDS = [
  "captain",
  "headCoach",
  "homeGround",
  "titles",
  "wins",
  "losses",
  "points",
] as const;

export type TeamField = (typeof TEAM_FIELDS)[number];

export interface ITeam extends Document {
  name: string;
  short: string;
  captain: string;
  headCoach: string;
  homeGround: string;
  titles: number;
  wins: number;
  losses: number;
  points: number;
  createdAt: Date;
  updatedAt: Date;
}

const teamSchema = new Schema<ITeam>(
  {
    name: { type: String, required: true, trim: true },
    short: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    captain: { type: String, required: true },
    headCoach: { type: String, required: true },
    homeGround: { type: String, required: true },
    titles: { type: Number, required: true, default: 0, min: 0 },
    wins: { type: Number, required: true, default: 0, min: 0 },
    losses: { type: Number, required: true, default: 0, min: 0 },
    points: { type: Number, required: true, default: 0, min: 0 },
  },
  { timestamps: true },
);

export const Team = mongoose.model<ITeam>("Team", teamSchema);
