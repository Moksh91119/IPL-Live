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

      const striker = match.batters.find(
        (batter) => batter.isOnStrike && !batter.isOut,
      );

      if (!striker) {
        throw new Error("No active striker found.");
      }

      const isWicket = ballIndex === 11 || ballIndex === 25;
      const currentBalls = match.currentOverBalls;

      // Every simulated delivery in this demo is legal.
      striker.balls += 1;

      if (isWicket) {
        match.wickets += 1;
        striker.isOut = true;
        striker.isOnStrike = false;

        currentBalls.push("W");
        match.bowler.wickets += 1;

        // A new batter enters unless the innings is all out.
        if (match.wickets < 10) {
          match.batters.push({
            name: `Batter ${match.batters.length + 1}`,
            runs: 0,
            balls: 0,
            isOnStrike: true,
            isOut: false,
          });
        }
      } else {
        striker.runs += outcome;
        match.runs += outcome;
        match.bowler.runsConceded += outcome;

        currentBalls.push(outcome === 0 ? "•" : String(outcome));

        if (outcome % 2 === 1) {
          const activeBatters = match.batters.filter((batter) => !batter.isOut);

          activeBatters.forEach((batter) => {
            batter.isOnStrike = !batter.isOnStrike;
          });
        }
      }

      const completedBalls = Number(match.overs.split(".")[1] || 0) + 1;

      const completedOvers = Number(match.overs.split(".")[0] || 0);

      if (completedBalls === 6) {
        match.overs = `${completedOvers + 1}.0`;
        match.bowler.overs = match.overs;
        match.currentOverBalls = [];

        const activeBatters = match.batters.filter((batter) => !batter.isOut);

        activeBatters.forEach((batter) => {
          batter.isOnStrike = !batter.isOnStrike;
        });
      } else {
        match.overs = `${completedOvers}.${completedBalls}`;
        match.bowler.overs = match.overs;
        match.currentOverBalls = currentBalls;
      }

      if (
        match.wickets >= 10 ||
        completedOvers >= match.totalOvers ||
        (completedOvers === match.totalOvers - 1 && completedBalls === 6)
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
