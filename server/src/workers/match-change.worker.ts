import type { Server } from "socket.io";
import { Match } from "../models/Match.js";

export async function startMatchChangeWorker(io: Server) {
  console.log("Starting match Change Stream worker...");

  const stream = Match.watch([], {
    fullDocument: "updateLookup",
  });

  stream.on("change", async (change) => {
    if (!change.documentKey?._id) return;

    try {
      const match = await Match.findById(change.documentKey._id).lean();

      if (!match) return;

      io.emit("match:score", {
        matchId: match._id.toString(),
        matchName: match.matchName,
        battingTeam: match.battingTeam,
        bowlingTeam: match.bowlingTeam,
        runs: match.runs,
        wickets: match.wickets,
        overs: match.overs,
        totalOvers: match.totalOvers,
        batters: match.batters,
        bowler: match.bowler,
        currentOverBalls: match.currentOverBalls,
        status: match.status,
        updatedAt: match.updatedAt,
      });
    } catch (error) {
      console.error("Match broadcast failed:", error);
    }
  });

  stream.on("error", (error) => {
    console.error("Match Change Stream error:", error);
  });

  return stream;
}
