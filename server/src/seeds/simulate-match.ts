import "dotenv/config";

import mongoose from "mongoose";
import { connectDatabase } from "../config/database.js";
import { Match } from "../models/Match.js";

const outcomes = [0, 1, 4, 2, 1, 6, 0, 1, 2, 4, 1, 0, 3, 1, 6, 0, 1, 2, 4, 1];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function simulateMatch() {
  try {
    await connectDatabase();

    const match = await Match.findOne({ status: "live" });

    if (!match) {
      throw new Error("No live match found. Run seed:match first.");
    }

    console.log(`Simulating: ${match.matchName}`);

    let ballIndex = 0;

    while (match.status === "live") {
      const outcome = outcomes[ballIndex % outcomes.length];

      const striker = match.batters.find((b) => b.isOnStrike);

      if (!striker) break;

      const isWicket = ballIndex === 11 || ballIndex === 25;
      const isLegalDelivery = true;

      const currentBalls = match.currentOverBalls;

      if (isWicket && match.wickets < 9) {
        match.wickets += 1;
        currentBalls.push("W");
        striker.isOnStrike = false;

        match.batters.push({
          name: `Batter ${match.wickets + 2}`,
          runs: 0,
          balls: 0,
          isOnStrike: true,
        });

        match.bowler.wickets += 1;
      } else {
        striker.runs += outcome;
        striker.balls += 1;

        match.runs += outcome;
        match.bowler.runsConceded += outcome;

        currentBalls.push(outcome === 0 ? "•" : String(outcome));

        if (outcome % 2 === 1) {
          match.batters.forEach((b) => {
            b.isOnStrike = !b.isOnStrike;
          });
        }
      }

      const completedBalls = isLegalDelivery
        ? Number(match.overs.split(".")[1] || 0) + 1
        : 0;

      const completedOvers = Number(match.overs.split(".")[0] || 0);

      if (completedBalls === 6) {
        match.overs = `${completedOvers + 1}.0`;
        match.bowler.overs = `${completedOvers + 1}.0`;
        match.currentOverBalls = [];

        match.batters.forEach((b) => {
          b.isOnStrike = !b.isOnStrike;
        });
      } else {
        match.overs = `${completedOvers}.${completedBalls}`;
        match.bowler.overs = match.overs;
        match.currentOverBalls = currentBalls;
      }

      if (
        match.wickets >= 10 ||
        Number(match.overs.split(".")[0]) >= match.totalOvers
      ) {
        match.status = "completed";
      }

      await match.save();

      console.log(
        `${match.battingTeam}: ${match.runs}/${match.wickets} (${match.overs})`,
      );

      ballIndex++;
      await delay(2500);
    }

    console.log("Match simulation completed.");
  } catch (error) {
    console.error("Simulation failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

simulateMatch();
