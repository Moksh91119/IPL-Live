import { Router } from "express";

import { authenticate } from "../auth/auth.middleware.js";

import {
  getMySubscriptions,
  subscribeToTeam,
  unsubscribeFromTeam,
} from "./subscription.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", getMySubscriptions);
router.put("/:teamId", subscribeToTeam);
router.delete("/:teamId", unsubscribeFromTeam);

export default router;
