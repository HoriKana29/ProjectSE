import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { env } from "./env.js";

const PgSessionStore = connectPgSimple(session);

export const sessionStore = new PgSessionStore({
  conString: env.DATABASE_URL,

  tableName: "session",

  createTableIfMissing: false,

  pruneSessionInterval: 900,
});

export const sessionMiddleware = session({
  store: sessionStore,

  name: env.SESSION_COOKIE_NAME,

  secret: env.SESSION_SECRET,

  resave: false,

  saveUninitialized: false,

  rolling: false,

  cookie: {
    httpOnly: true,

    secure: env.NODE_ENV === "production",

    sameSite: "lax",

    maxAge: env.SESSION_MAX_AGE,

    path: "/",
  },
});