import "dotenv/config";

import mongoose from "mongoose";
import { connectDatabase } from "../config/database.js";
import { Match } from "../models/Match.js";

async function seedMatch() {
  try {
    await connectDatabase();

    await Match.updateMany(
      { status: "live" },
      { $set: { status: "completed" } },
    );

    const match = await Match.create({
      matchName: "RCB vs CSK — Demo Match",
      battingTeam: "Royal Challengers Bengaluru",
      bowlingTeam: "Chennai Super Kings",
      runs: 0,
      wickets: 0,
      overs: "0.0",
      totalOvers: 20,
      batters: [
        {
          name: "Virat Kohli",
          runs: 0,
          balls: 0,
          isOnStrike: true,
          isOut: false,
        },
        {
          name: "Phil Salt",
          runs: 0,
          balls: 0,
          isOnStrike: false,
          isOut: false,
        },
      ],
      bowler: {
        name: "Deepak Chahar",
        overs: "0.0",
        runsConceded: 0,
        wickets: 0,
      },
      currentOverBalls: [],
      status: "live",
    });

    console.log("Demo match created:", match.id);
  } catch (error) {
    console.error("Match seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedMatch();
