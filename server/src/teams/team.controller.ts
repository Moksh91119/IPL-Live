import type { Request, Response } from "express";
import mongoose from "mongoose";
import { z } from "zod";

import { Team, TEAM_FIELDS } from "../models/Team.js";
import { Subscription } from "../models/Subscription.js";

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

  const updatedFields = Object.keys(update).filter((field) =>
    TEAM_FIELDS.includes(field as (typeof TEAM_FIELDS)[number]),
  );

  const hasChanges = updatedFields.some(
    (field) => oldTeam.get(field) !== update[field],
  );

  if (!hasChanges) {
    return res.json({
      success: true,
      message: "No changes detected",
      updatedFields: [],
      notificationCount: 0,
      team: oldTeam,
    });
  }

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

  const subscriptions = await Subscription.find({
    teamId: team._id,
  }).lean();

  const notificationCount = subscriptions.filter((subscription) =>
    subscription.fields.includes("*")
      ? updatedFields.length > 0
      : updatedFields.some((field) => subscription.fields.includes(field)),
  ).length;

  return res.json({
    success: true,
    message: "Team updated successfully",
    updatedFields,
    notificationCount,
    team,
  });
}
