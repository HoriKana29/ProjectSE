import type {
  Request,
  Response,
  NextFunction,
} from "express";

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (res.headersSent) {
    return next(err);
  }

  if (
    err instanceof Error &&
    "type" in err &&
    err.type === "entity.parse.failed"
  ) {
    res.status(400).json({
      success: false,
      error: {
        code: "INVALID_JSON",
        message: "Invalid JSON format",
      },
    });

    return;
  }

  console.error("Unexpected server error", {
    method: req.method,
    path: req.path,
    name: err instanceof Error ? err.name : "UnknownError",
  });

  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "Internal server error",
    },
  });
}