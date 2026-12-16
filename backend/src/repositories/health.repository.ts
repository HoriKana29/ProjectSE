import { prisma } from "../config/prisma.js";

export async function pingDatabase(): Promise<void> {
  await prisma.$queryRaw`SELECT 1`;
}