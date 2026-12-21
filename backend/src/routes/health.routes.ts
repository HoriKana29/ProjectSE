import { Router } from "express";
import { env } from "../config/env.js";

import {
  getHealth,
  getReadiness,
  testSession,
} from "../controllers/health.controller.js";

const router = Router();

router.get("/", getHealth);

router.get("/ready", getReadiness);

if (env.NODE_ENV === "development") {
  router.post("/session", testSession);
}

export default router;