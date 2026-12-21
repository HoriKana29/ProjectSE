import type { Request, Response } from "express";
import { checkReadiness } from "../services/health.service.js";

export function getHealth(_req: Request, res: Response) {
  res.status(200).json({
    status: "ok",
  });
}

export async function getReadiness(
  _req: Request,
  res: Response
) {
  const result = await checkReadiness();

  const statusCode = result.ready ? 200 : 503;

  res.status(statusCode).json(result);
}

export function testSession(req: Request, res: Response) {
  req.session.visitCount =
    (req.session.visitCount ?? 0) + 1;

  res.status(200).json({
    message: "Session is working",
    visitCount: req.session.visitCount,
    isLoggedIn: Boolean(req.session.userId),
  });
}