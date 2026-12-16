import type { Request, Response } from "express";

export function notFoundHandler(
  _req: Request,
  res: Response
) {
  res.status(404).json({
    success: false,
    error: {
      code: "ROUTE_NOT_FOUND",
      message: "Requested endpoint not found",
    },
  });
}