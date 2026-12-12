import { Router } from "express";
import { authenticate } from "../auth/auth.middleware.js";

import { getNotifications, markAllAsRead } from "./notification.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", getNotifications);
router.patch("/read-all", markAllAsRead);

export default router;
