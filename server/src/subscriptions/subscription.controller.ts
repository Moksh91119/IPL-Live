import type { Request, Response } from "express";
import mongoose from "mongoose";
import { z } from "zod";

import { Subscription } from "../models/Subscription.js";
import { Team, TEAM_FIELDS } from "../models/Team.js";

const subscriptionSchema = z.object({
  fields: z
    .array(z.union([z.literal("*"), z.enum(TEAM_FIELDS)]))
    .min(1)
    .refine(
      (fields) =>
        fields.includes("*")
          ? fields.length === 1
          : new Set(fields).size === fields.length,
      "Fields must be unique and '*' cannot be combined with other fields",
    ),
});

export async function getMySubscriptions(req: Request, res: Response) {
  const subscriptions = await Subscription.find({
    userId: req.auth!.userId,
  }).populate("teamId");

  return res.json({
    success: true,
    count: subscriptions.length,
    subscriptions,
  });
}

export async function subscribeToTeam(req: Request, res: Response) {
  const userId = req.auth!.userId;
  const teamId = req.params.teamId;

  if (!mongoose.isValidObjectId(teamId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid team ID",
    });
  }

  const parsed = subscriptionSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid subscription preferences",
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  const team = await Team.findById(teamId);

  if (!team) {
    return res.status(404).json({
      success: false,
      message: "Team not found",
    });
  }

  const subscription = await Subscription.findOneAndUpdate(
    { userId, teamId },
    { $set: { fields: parsed.data.fields } },
    {
      returnDocument: "after",
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );

  return res.json({
    success: true,
    message: "Subscription saved successfully",
    subscription,
  });
}

export async function unsubscribeFromTeam(req: Request, res: Response) {
  const userId = req.auth!.userId;
  const teamId = req.params.teamId;

  if (!mongoose.isValidObjectId(teamId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid team ID",
    });
  }

  const result = await Subscription.findOneAndDelete({
    userId,
    teamId,
  });

  if (!result) {
    return res.status(404).json({
      success: false,
      message: "Subscription not found",
    });
  }

  return res.json({
    success: true,
    message: "Unsubscribed successfully",
  });
}
