import { googleClient } from "../config/google.js";
import { env } from "../config/env.js";
import { Prisma } from "../generated/prisma/client.js";


import {
  findGoogleAccount,
  createGoogleUser,
  findAuthUserById,
} from "../repositories/auth.repository.js";

export interface GoogleUser {
  sub: string;
  email: string;
  name: string;
  emailVerified: boolean;
}

export async function verifyGoogleIdentity(
  code: string,
  codeVerifier: string
): Promise<GoogleUser> {
  const { tokens } = await googleClient.getToken({
    code,
    codeVerifier,
  });

  if (!tokens.id_token) {
    throw new Error("Google ID token is missing");
  }

  const ticket = await googleClient.verifyIdToken({
    idToken: tokens.id_token,
    audience: env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();

  if (!payload) {
    throw new Error("Google payload is missing");
  }

  if (!payload.sub || !payload.email) {
    throw new Error("Required Google user information is missing");
  }

  if (payload.email_verified !== true) {
    throw new Error("Google email is not verified");
  }

  return {
    sub: payload.sub,
    email: payload.email,
    name: payload.name?.trim() || payload.email,
    emailVerified: payload.email_verified,
  };

}

export async function findOrCreateGoogleUser(
  googleUser: GoogleUser
) {
  const account = await findGoogleAccount(
    googleUser.sub
  );

  if (account) {
    return {
      user: account.user,
      isNewUser: false,
    };
  }

  try {
    const newUser = await createGoogleUser({
      sub: googleUser.sub,
      email: googleUser.email,
      name: googleUser.name,
    });

    return {
      user: newUser,
      isNewUser: true,
    };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const existingAccount = await findGoogleAccount(
        googleUser.sub
      );

      if (existingAccount) {
        return {
          user: existingAccount.user,
          isNewUser: false,
        };
      }

      return null;
    }

    throw error;
  }
}

export async function getAuthUser(userId: string) {
  return findAuthUserById(userId);
}