import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum([
    "development",
    "test",
    "production",
  ]),

  PORT: z.coerce.number().int().min(1).max(65535),

  FRONTEND_ORIGIN: z.url({
    protocol: /^https?$/,
  }).refine(
    (value) => new URL(value).origin === value,
    "กรุณาระบุ Origin โดยไม่มี path หรือ / ต่อท้าย"
  ),

  DATABASE_URL: z.url({
    protocol: /^postgres(ql)?$/,
  }),

  GOOGLE_CLIENT_ID: z.string()
    .trim()
    .endsWith(".apps.googleusercontent.com"),

  GOOGLE_CLIENT_SECRET: z.string()
    .trim()
    .min(1),

  GOOGLE_REDIRECT_URI: z.url({
    protocol: /^https?$/,
  }),

  SESSION_SECRET: z.string()
    .regex(
      /^[a-fA-F0-9]{128}$/,
      "SESSION_SECRET must contain 128 hexadecimal characters"
    ),

  SESSION_MAX_AGE: z.coerce.number()
    .int()
    .positive(),

  SESSION_COOKIE_NAME: z.string()
    .regex(/^[a-zA-Z0-9._-]+$/),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("Invalid environment variables:");

  for (const issue of result.error.issues) {
    console.error(
      `- ${issue.path.join(".")}: ${issue.message}`
    );
  }

  process.exit(1);
}

export const env = result.data;