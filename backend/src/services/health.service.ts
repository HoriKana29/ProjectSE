import { pingDatabase } from "../repositories/health.repository.js";

export async function checkReadiness() {
  try {
    await pingDatabase();

    return {
      ready: true,
      database: "connected",
    };
  } catch {
    return {
      ready: false,
      database: "unavailable",
    };
  }
}