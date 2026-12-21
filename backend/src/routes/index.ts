import { Router } from "express";

import healthRouter from "./health.routes.js";
import authRouter from "./auth.router.js";
import userRoutes from "./user.routes.js";

const router = Router();

router.use("/health", healthRouter);

router.use("/auth", authRouter);

router.use("/users", userRoutes);

export default router;