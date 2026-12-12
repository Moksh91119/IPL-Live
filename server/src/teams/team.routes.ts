import { Router } from "express";
import { getTeams, getTeam, updateTeam } from "./team.controller.js";

import { authenticate, requireAdmin } from "../auth/auth.middleware.js";

const router = Router();

router.get("/", getTeams);
router.get("/:id", getTeam);

router.patch("/:id", authenticate, requireAdmin, updateTeam);

export default router;
