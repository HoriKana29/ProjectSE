import { prisma } from "../config/prisma.js";

export async function findGoogleAccount(
  providerAccountId: string
) {
  return prisma.account.findUnique({
    where: {
      provider_providerAccountId: {
        provider: "GOOGLE",
        providerAccountId,
      },
    },
    include: {
      user: true,
    },
  });
}

export async function createGoogleUser(data: {
  sub: string;
  email: string;
  name: string;
}) {
  return prisma.user.create({
    data: {
      email: data.email,
      name: data.name,

      accounts: {
        create: {
          provider: "GOOGLE",
          providerAccountId: data.sub,
        },
      },
    },
  });
}

export async function findAuthUserById(userId: string) {
  return prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
    },
  });
}