import type { Request, Response } from "express";
import { Notification } from "../models/Notification.js";

export async function getNotifications(req: Request, res: Response) {
  const userId = req.auth!.userId;

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

  const [notifications, unreadCount, total] = await Promise.all([
    Notification.find({ userId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Notification.countDocuments({
      userId,
      isRead: false,
    }),

    Notification.countDocuments({ userId }),
  ]);

  return res.json({
    success: true,
    notifications,
    unreadCount,
    total,
    page,
    limit,
  });
}

export async function markAllAsRead(req: Request, res: Response) {
  const result = await Notification.updateMany(
    {
      userId: req.auth!.userId,
      isRead: false,
    },
    {
      $set: { isRead: true },
    },
  );

  return res.json({
    success: true,
    message: "All notifications marked as read",
    modifiedCount: result.modifiedCount,
  });
}
