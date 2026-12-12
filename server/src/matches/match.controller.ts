import type { Request, Response } from "express";
import { Match } from "../models/Match.js";

export async function getLiveMatch(_req: Request, res: Response) {
  const match = await Match.findOne({
    status: "live",
  })
    .sort({ updatedAt: -1 })
    .lean();

  return res.json({
    success: true,
    match,
  });
}
