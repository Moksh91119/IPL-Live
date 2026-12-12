import mongoose, { Schema, Document } from "mongoose";

export interface IMatch extends Document {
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
  }[];
  bowler: {
    name: string;
    overs: string;
    runsConceded: number;
    wickets: number;
  };
  currentOverBalls: string[];
  status: "live" | "completed";
  updatedAt: Date;
}

const batterSchema = new Schema(
  {
    name: { type: String, required: true },
    runs: { type: Number, default: 0, min: 0 },
    balls: { type: Number, default: 0, min: 0 },
    isOnStrike: { type: Boolean, default: false },
  },
  { _id: false },
);

const bowlerSchema = new Schema(
  {
    name: { type: String, required: true },
    overs: { type: String, default: "0.0" },
    runsConceded: { type: Number, default: 0, min: 0 },
    wickets: { type: Number, default: 0, min: 0 },
  },
  { _id: false },
);

const matchSchema = new Schema<IMatch>(
  {
    battingTeam: { type: String, required: true },
    bowlingTeam: { type: String, required: true },
    runs: { type: Number, default: 0, min: 0 },
    wickets: { type: Number, default: 0, min: 0, max: 10 },
    overs: { type: String, default: "0.0" },
    totalOvers: { type: Number, default: 20 },
    batters: { type: [batterSchema], default: [] },
    bowler: { type: bowlerSchema, required: true },
    currentOverBalls: { type: [String], default: [] },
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
