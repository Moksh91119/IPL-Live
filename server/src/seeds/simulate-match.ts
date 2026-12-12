import "dotenv/config";

import mongoose from "mongoose";
import { connectDatabase } from "../config/database.js";
import { Match } from "../models/Match.js";

const outcomes = [0, 1, 4, 2, 1, 6, 0, 1, 2, 4, 1, 0, 3, 1, 6, 0, 1, 2, 4, 1];
const wicketBalls = new Set([11, 25]);

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function getLegalBallCount(overs: string): number {
  const [completedOvers, ballsInOver] = overs.split(".").map(Number);

  if (
    !Number.isInteger(completedOvers) ||
    !Number.isInteger(ballsInOver) ||
    completedOvers < 0 ||
    ballsInOver < 0 ||
    ballsInOver > 5
  ) {
    throw new Error(`Invalid overs format: ${overs}`);
  }

  return completedOvers * 6 + ballsInOver;
}

function swapStrike(match: Awaited<ReturnType<typeof Match.findOne>>) {
  if (!match) return;

  const activeBatters = match.batters.filter((batter) => !batter.isOut);

  if (activeBatters.length !== 2) return;

  const striker = activeBatters.find((batter) => batter.isOnStrike);
  const nonStriker = activeBatters.find((batter) => !batter.isOnStrike);

  if (!striker || !nonStriker) return;

  striker.isOnStrike = false;
  nonStriker.isOnStrike = true;
}

async function simulateMatch() {
  const delayMs = Math.max(
    1000,
    Number(process.env.SIMULATION_DELAY_MS ?? 25000),
  );

  try {
    await connectDatabase();

    const match = await Match.findOne({ status: "live" });

    if (!match) {
      throw new Error("No live match found. Run seed:match first.");
    }

    console.log(`Simulating: ${match.matchName}`);

    let legalBallCount = getLegalBallCount(match.overs);

    while (match.status === "live") {
      const striker = match.batters.find(
        (batter) => batter.isOnStrike && !batter.isOut,
      );

      if (!striker) {
        throw new Error("No active striker found.");
      }

      const ballIndex = legalBallCount;
      const outcome = outcomes[ballIndex % outcomes.length];
      const isWicket = wicketBalls.has(ballIndex);

      // Every simulated delivery is a legal ball.
      striker.balls += 1;

      if (isWicket) {
        match.wickets += 1;
        striker.isOut = true;
        striker.isOnStrike = false;

        match.currentOverBalls.push("W");
        match.bowler.wickets += 1;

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

        match.currentOverBalls.push(outcome === 0 ? "•" : String(outcome));

        if (outcome % 2 === 1) {
          swapStrike(match);
        }
      }

      legalBallCount += 1;

      const completedOvers = Math.floor(legalBallCount / 6);
      const ballsInOver = legalBallCount % 6;

      match.overs = `${completedOvers}.${ballsInOver}`;
      match.bowler.overs = match.overs;

      if (ballsInOver === 0) {
        swapStrike(match);
        match.currentOverBalls = [];
      }

      if (match.wickets >= 10 || legalBallCount >= match.totalOvers * 6) {
        match.status = "completed";
      }

      await match.save();

      console.log(
        `${match.battingTeam}: ${match.runs}/${match.wickets} (${match.overs})`,
      );

      if (match.status === "live") {
        await delay(delayMs);
      }
    }

    console.log("Match simulation completed.");
  } catch (error) {
    console.error("Simulation failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void simulateMatch();
