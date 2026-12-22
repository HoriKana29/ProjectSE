import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { env } from "../config/env.js";

export function requireOrigin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const origin = req.get("Origin");

  if (origin !== env.FRONTEND_ORIGIN) {
    res.status(403).json({
      success: false,
      error: {
        code: "INVALID_ORIGIN",
        message: "Request origin is not allowed",
      },
    });

    return;
  }

  next();
}