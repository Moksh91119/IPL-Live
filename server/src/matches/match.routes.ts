import { Router } from "express";
import { getLiveMatch } from "./match.controller.js";

const router = Router();

router.get("/live", getLiveMatch);

export default router;
