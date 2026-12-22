import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { getAuthUser } from "../services/auth.service.js";

import {
  destroyCurrentSession,
} from "../utils/session.utils.js";

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  res.set("Cache-Control", "no-store");

  const userId = req.session.userId;

  // 1. ตรวจสอบว่ามีการ Login หรือไม่
  if (!userId) {
    res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Authentication required",
      },
    });

    return;
  }

  // 2. ค้นหา User จาก Database
  const user = await getAuthUser(userId);

  // 3. ตรวจสอบว่า User ยังมีอยู่หรือไม่
  if (!user) {
    await destroyCurrentSession(req, res);

    res.status(401).json({
      success: false,
      error: {
        code: "INVALID_SESSION",
        message: "Session is no longer valid",
      },
    });

    return;
  }

  // 4. ตรวจสอบว่าบัญชีถูกระงับหรือไม่
  if (!user.isActive) {
    await destroyCurrentSession(req, res);

    res.status(403).json({
      success: false,
      error: {
        code: "ACCOUNT_DISABLED",
        message: "This account has been disabled",
      },
    });

    return;
  }

  // 5. นำข้อมูล User มาใส่ใน Request
  req.user = user;

  // 6. อนุญาตให้ทำงานต่อ
  next();
}