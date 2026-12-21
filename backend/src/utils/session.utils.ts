import type { Request, Response } from "express";

import { env } from "../config/env.js";

export async function destroyCurrentSession(
  req: Request,
  res: Response
) {
  await new Promise<void>((resolve, reject) => {
    req.session.destroy((err) => {
      if (err) {
        reject(err);
        return;
      }

      resolve();
    });
  });

  res.clearCookie(env.SESSION_COOKIE_NAME, {
    path: "/",
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
  });
}