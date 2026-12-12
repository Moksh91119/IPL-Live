import { Team } from "../models/Team.js";
import { ChangeStreamState } from "../models/ChangeStreamState.js";
import { processTeamChange } from "../services/notification.service.js";

const STREAM_NAME = "team-updates";
const RECONNECT_DELAY = 3000;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function startTeamChangeWorker(
  io: Parameters<typeof processTeamChange>[1],
) {
  console.log("[TEAM STREAM] Worker started");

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
          ? "[TEAM STREAM] Resuming from saved token"
          : "[TEAM STREAM] Starting new stream",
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

            console.log("[TEAM STREAM] Event processed");
          });

          queue.catch((error) => {
            console.error("[TEAM STREAM] Processing failed:", error);

            void stream!.close();
            finish(error);
          });
        });

        stream!.on("error", (error) => {
          console.error("[TEAM STREAM] Stream error:", error);
          finish(error);
        });

        stream!.on("close", () => {
          console.log("[TEAM STREAM] Stream closed");
          finish();
        });

        stream!.on("end", () => {
          console.log("[TEAM STREAM] Stream ended");
          finish();
        });
      });
    } catch (error) {
      console.error("[TEAM STREAM] Worker error:", error);

      const code = (error as { code?: number }).code;

      // MongoDB ChangeStreamHistoryLost
      if (code === 286) {
        console.error(
          "[TEAM STREAM] Resume history lost. Clearing expired token.",
        );

        await ChangeStreamState.deleteOne({
          name: STREAM_NAME,
        });
      }
    } finally {
      await stream?.close().catch(() => undefined);
    }

    console.log(`[TEAM STREAM] Reconnecting in ${RECONNECT_DELAY}ms`);

    await delay(RECONNECT_DELAY);
  }
}
