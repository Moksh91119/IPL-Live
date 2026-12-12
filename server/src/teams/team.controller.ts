import type { Request, Response } from "express";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import type { Server } from "socket.io";
import { z } from "zod";

import { Team, TEAM_FIELDS } from "../models/Team.js";
import { Subscription } from "../models/Subscription.js";
import { Notification } from "../models/Notification.js";

const teamUpdateSchema = z
  .object({
    captain: z.string().trim().min(1).max(100).optional(),
    headCoach: z.string().trim().min(1).max(100).optional(),
    homeGround: z.string().trim().min(1).max(150).optional(),
    titles: z.number().int().min(0).optional(),
    wins: z.number().int().min(0).optional(),
    losses: z.number().int().min(0).optional(),
    points: z.number().int().min(0).optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required",
  );

export async function getTeams(_req: Request, res: Response) {
  const teams = await Team.find().sort({ name: 1 });

  return res.json({
    success: true,
    count: teams.length,
    teams,
  });
}

export async function getTeam(req: Request, res: Response) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid team ID",
    });
  }

  const team = await Team.findById(req.params.id);

  if (!team) {
    return res.status(404).json({
      success: false,
      message: "Team not found",
    });
  }

  return res.json({ success: true, team });
}

export async function updateTeam(req: Request, res: Response) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid team ID",
    });
  }

  const parsed = teamUpdateSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid team update",
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  const oldTeam = await Team.findById(req.params.id);

  if (!oldTeam) {
    return res.status(404).json({
      success: false,
      message: "Team not found",
    });
  }

  const update = Object.fromEntries(
    Object.entries(parsed.data).filter(([, value]) => value !== undefined),
  );

  const changes = Object.entries(update)
    .filter(([field, newValue]) => {
      return (
        TEAM_FIELDS.includes(field as (typeof TEAM_FIELDS)[number]) &&
        oldTeam.get(field) !== newValue
      );
    })
    .map(([field, newValue]) => ({
      field,
      oldValue: oldTeam.get(field),
      newValue,
    }));

  const team = await Team.findByIdAndUpdate(
    req.params.id,
    { $set: update },
    {
      returnDocument: "after",
      runValidators: true,
    },
  );

  if (!team) {
    return res.status(404).json({
      success: false,
      message: "Team not found",
    });
  }

  let notificationCount = 0;

  if (changes.length > 0) {
    const subscriptions = await Subscription.find({
      teamId: team._id,
    }).lean();

    const io = req.app.locals.io as Server | undefined;

    for (const subscription of subscriptions) {
      const matchingChanges = subscription.fields.includes("*")
        ? changes
        : changes.filter((change) =>
            subscription.fields.includes(change.field),
          );

      if (matchingChanges.length === 0) continue;

      const saved = await Notification.create({
        userId: subscription.userId,
        teamId: team._id,
        teamName: team.name,
        type: "team_update",
        title: `${team.short} updated`,
        changes: matchingChanges,
        isRead: false,
        eventId: randomUUID(),
      });

      notificationCount++;

      if (io) {
        io.to(`user:${subscription.userId.toString()}`).emit(
          "notification:new",
          saved.toObject(),
        );
      }
    }
  }

  return res.json({
    success: true,
    message: "Team updated successfully",
    updatedFields: Object.keys(update),
    notificationCount,
    team,
  });
}
