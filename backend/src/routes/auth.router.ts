import { Router } from "express";

import {
  googleLogin,
  googleCallback,
  logout
} from "../controllers/auth.controller.js";

import {
  requireOrigin,
} from "../middlewares/require-origin.middleware.js";

const router = Router();

router.get("/google", googleLogin);

router.get("/google/callback", googleCallback);

router.post("/logout", requireOrigin, logout);


export default router;