import mongoose, { Schema, Document } from "mongoose";

export interface IMatch extends Document {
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
  createdAt: Date;
  updatedAt: Date;
}

const matchSchema = new Schema<IMatch>(
  {
    matchName: { type: String, required: true },
    battingTeam: { type: String, required: true },
    bowlingTeam: { type: String, required: true },
    runs: { type: Number, default: 0, min: 0 },
    wickets: { type: Number, default: 0, min: 0, max: 10 },
    overs: { type: String, default: "0.0" },
    totalOvers: { type: Number, default: 20, min: 1 },
    batters: [
      {
        name: { type: String, required: true },
        runs: { type: Number, default: 0, min: 0 },
        balls: { type: Number, default: 0, min: 0 },
        isOnStrike: { type: Boolean, default: false },
        isOut: { type: Boolean, default: false },
      },
    ],
    bowler: {
      name: { type: String, required: true },
      overs: { type: String, default: "0.0" },
      runsConceded: { type: Number, default: 0, min: 0 },
      wickets: { type: Number, default: 0, min: 0 },
    },
    currentOverBalls: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["live", "completed"],
      default: "live",
    },
  },
  { timestamps: true },
);

matchSchema.index({ status: 1, updatedAt: -1 });

export const Match = mongoose.model<IMatch>("Match", matchSchema);
