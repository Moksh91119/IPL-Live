import mongoose from "mongoose";

import { Team } from "../models/Team.js";
import { ChangeStreamState } from "../models/ChangeStreamState.js";
import { processTeamChange } from "../services/notification.service.js";

const STREAM_NAME = "team-updates";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function startTeamChangeWorker(
  io: Parameters<typeof processTeamChange>[1],
) {
  console.log("Starting team Change Stream worker...");

  while (true) {
    let stream: ReturnType<typeof Team.watch> | undefined;

    try {
      const state = await ChangeStreamState.findOne({
        name: STREAM_NAME,
      }).lean();

      stream = Team.watch([], {
        fullDocument: "updateLookup",
        ...(state?.resumeToken ? { resumeAfter: state.resumeToken } : {}),
      });

      console.log(
        state?.resumeToken
          ? "Resuming Team Change Stream"
          : "Starting new Team Change Stream",
      );

      await new Promise<void>((resolve, reject) => {
        let settled = false;
        let queue = Promise.resolve();

        const finish = (error?: unknown) => {
          if (settled) return;
          settled = true;

          if (error) reject(error);
          else resolve();
        };

        stream!.on("change", (change) => {
          queue = queue.then(async () => {
            if ("documentKey" in change) {
              await processTeamChange(
                change as unknown as Parameters<typeof processTeamChange>[0],
                io,
              );
            }
            await ChangeStreamState.findOneAndUpdate(
              { name: STREAM_NAME },
              {
                $set: {
                  resumeToken: change._id,
                },
              },
              {
                upsert: true,
                returnDocument: "after",
              },
            );
          });

          queue.catch((error) => {
            console.error("Change processing failed:", error);
            void stream!.close();
            finish(error);
          });
        });

        stream!.on("error", (error) => {
          finish(error);
        });

        stream!.on("close", () => {
          finish();
        });

        stream!.on("end", () => {
          finish();
        });
      });
    } catch (error) {
      console.error("Team Change Stream error:", error);

      const code = (error as { code?: number }).code;

      if (code === 136 || code === 237) {
        await ChangeStreamState.deleteOne({
          name: STREAM_NAME,
        });

        console.error("Resume token expired. Starting a fresh stream.");
      }
    } finally {
      await stream?.close().catch(() => undefined);
    }

    console.log("Reconnecting Change Stream in 3 seconds...");
    await delay(3000);
  }
}
