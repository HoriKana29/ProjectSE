import type { CorsOptions } from "cors";
import { env } from "./env.js";

export const corsOptions = {
  origin: env.FRONTEND_ORIGIN,
  credentials: true,
} satisfies CorsOptions;