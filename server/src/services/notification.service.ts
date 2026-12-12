import { createHash } from "node:crypto";
import type { Server } from "socket.io";
import type { ChangeStreamDocument } from "mongodb";

import { Team, TEAM_FIELDS } from "../models/Team.js";
import { Subscription } from "../models/Subscription.js";
import { Notification } from "../models/Notification.js";

type TeamChangeEvent = ChangeStreamDocument & {
  documentKey: { _id: unknown };
  _id: Record<string, unknown>;
  updateDescription?: {
    updatedFields?: Record<string, unknown>;
    removedFields?: string[];
  };
};

export async function processTeamChange(
  change: TeamChangeEvent,
  io: Server,
): Promise<void> {
  const teamId = change.documentKey?._id;

  if (!teamId) return;

  const updatedFields = change.updateDescription?.updatedFields ?? {};
  const removedFields = change.updateDescription?.removedFields ?? [];

  const changedFieldNames = new Set([
    ...Object.keys(updatedFields),
    ...removedFields,
  ]);

  const changes = TEAM_FIELDS.filter((field) =>
    changedFieldNames.has(field),
  ).map((field) => ({
    field,
    newValue: field in updatedFields ? updatedFields[field] : null,
  }));

  if (changes.length === 0) return;

  const team = await Team.findById(teamId).lean();

  if (!team) return;

  // A deterministic event ID makes retries safe.
  const eventId = createHash("sha256")
    .update(JSON.stringify(change._id))
    .digest("hex");

  const subscriptions = await Subscription.find({
    teamId,
  }).lean();

  for (const subscription of subscriptions) {
    const fields = subscription.fields;

    const matchingChanges = fields.includes("*")
      ? changes
      : changes.filter((change) => fields.includes(change.field));

    if (matchingChanges.length === 0) continue;

    const notification = {
      userId: subscription.userId,
      teamId: team._id,
      teamName: team.name,
      type: "team_update" as const,
      title: `${team.short} updated`,
      changes: matchingChanges,
      isRead: false,
      eventId,
    };

    try {
      const saved = await Notification.create(notification);

      io.to(`user:${subscription.userId.toString()}`).emit(
        "notification:new",
        saved.toObject(),
      );
    } catch (error: unknown) {
      // A duplicate means this event was already persisted
      // during an earlier processing attempt.
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        continue;
      }

      throw error;
    }
  }
}
