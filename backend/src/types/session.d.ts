import "express-session";

declare module "express-session" {
  interface SessionData {
    userId?: string;
    visitCount?: number;

    googleOAuth?: {
      state: string;
      codeVerifier: string;
      expiresAt: number;
    };
  }
}