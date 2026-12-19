import type { Request, Response } from "express";
import { randomBytes } from "node:crypto";
import { CodeChallengeMethod } from "google-auth-library";
import {
  verifyGoogleIdentity,
  findOrCreateGoogleUser,
  type GoogleUser,
} from "../services/auth.service.js";
import { env } from "../config/env.js";
import {
  destroyCurrentSession,
} from "../utils/session.utils.js";


import { googleClient } from "../config/google.js";

export async function googleLogin(
  req: Request,
  res: Response
) {
  const state = randomBytes(32).toString("hex");

  const { codeVerifier, codeChallenge } =
    await googleClient.generateCodeVerifierAsync();

  if (!codeChallenge) {
    throw new Error("Failed to generate PKCE challenge");
  }

  req.session.googleOAuth = {
    state,
    codeVerifier,
    expiresAt: Date.now() + 10 * 60 * 1000,
  };

  const authorizationUrl = googleClient.generateAuthUrl({
    scope: ["openid", "email", "profile"],
    state,
    prompt: "select_account",
    code_challenge: codeChallenge,
    code_challenge_method: CodeChallengeMethod.S256,
  });

  await new Promise<void>((resolve, reject) => {
    req.session.save((err) => {
      if (err) {
        reject(err);
        return;
      }

      resolve();
    });
  });

  res.redirect(authorizationUrl);
}

export async function googleCallback(
  req: Request,
  res: Response
) {
  res.set("Cache-Control", "no-store");
  res.set("Referrer-Policy", "no-referrer");

  const { code, state, error } = req.query;

  const pendingLogin = req.session.googleOAuth;

  if (
    !pendingLogin ||
    typeof state !== "string" ||
    state !== pendingLogin.state ||
    Date.now() >= pendingLogin.expiresAt
  ) {
    res.status(400).json({
      success: false,
      error: {
        code: "INVALID_OAUTH_STATE",
        message: "Invalid or expired login request",
      },
    });

    return;
  }

  delete req.session.googleOAuth;

  await new Promise<void>((resolve, reject) => {
    req.session.save((err) => {
      if (err) {
        reject(err);
        return;
      }

      resolve();
    });
  });

  if (error !== undefined) {
    res.status(400).json({
      success: false,
      error: {
        code: "GOOGLE_LOGIN_CANCELLED",
        message: "Google login was cancelled or failed",
      },
    });

    return;
  }

  if (typeof code !== "string" || !code) {
    res.status(400).json({
      success: false,
      error: {
        code: "MISSING_AUTHORIZATION_CODE",
        message: "Authorization code is missing",
      },
    });

    return;
  }

    let googleUser: GoogleUser;

  try {
    googleUser = await verifyGoogleIdentity(
      code,
      pendingLogin.codeVerifier
    );
  } catch {
    res.status(401).json({
      success: false,
      error: {
        code: "GOOGLE_AUTH_FAILED",
        message: "Unable to verify Google identity",
      },
    });

    return;
  }

  const result = await findOrCreateGoogleUser(
    googleUser
  );

  if (!result) {
    res.status(409).json({
      success: false,
      error: {
        code: "ACCOUNT_CONFLICT",
        message: "Unable to create or link this account",
      },
    });

    return;
  }

  const { user, isNewUser } = result;

  if (!user.isActive) {
    res.status(403).json({
      success: false,
      error: {
        code: "ACCOUNT_DISABLED",
        message: "Account is disabled",
      },
    });

    return;
  }

  await new Promise<void>((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) {
        reject(err);
        return;
      }

      resolve();
    });
  });

  req.session.userId = user.id;

  await new Promise<void>((resolve, reject) => {
    req.session.save((err) => {
      if (err) {
        reject(err);
        return;
      }

      resolve();
    });
  });

  res.status(200).json({
    success: true,
    message: "Login successful",

    ...(env.NODE_ENV === "development" && {
      isNewUser,

      user: {
        id: user.id,
        name: user.name,
        role: user.role,
        provider: "GOOGLE",
      },
    }),
  });
}

export async function logout(
  req: Request,
  res: Response
) {
  res.set("Cache-Control", "no-store");

  await destroyCurrentSession(req, res);

  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
}