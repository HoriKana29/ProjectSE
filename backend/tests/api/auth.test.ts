import { test, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

import app from "../../src/app.js";
import { env } from "../../src/config/env.js";
import { prisma } from "../../src/config/prisma.js";
import {
  sessionStore,
  sessionMiddleware,
} from "../../src/config/session.js";

import express from "express";
import { randomUUID } from "node:crypto";
import type { TestContext } from "node:test";



if (env.NODE_ENV === "production") {
  throw new Error("Cannot run authentication tests in production");
}

after(async () => {
  await sessionStore.close();
  await prisma.$disconnect();
});

async function startGoogleLogin() {
  const agent = request.agent(app);

  const response = await agent
    .get("/api/auth/google")
    .expect(302);

  const authorizationUrl = new URL(
    response.headers.location
  );

  const state = authorizationUrl.searchParams.get("state");

  assert.ok(state);

  return {
    agent,
    authorizationUrl,
    state,
  };
}

test("TC01 - Reject unauthenticated user", async () => {
  const response = await request(app)
    .get("/api/users/me")
    .expect(401);

  assert.equal(response.body.success, false);

  assert.equal(
    response.body.error.code,
    "UNAUTHENTICATED"
  );
});

test("TC02 - Google login redirect", async () => {
  const { agent, authorizationUrl } =
    await startGoogleLogin();

  try {
    assert.equal(
      authorizationUrl.origin,
      "https://accounts.google.com"
    );

    assert.equal(
      authorizationUrl.searchParams.get("client_id"),
      env.GOOGLE_CLIENT_ID
    );

    assert.equal(
      authorizationUrl.searchParams.get("redirect_uri"),
      env.GOOGLE_REDIRECT_URI
    );
  } finally {
    await agent
      .post("/api/auth/logout")
      .set("Origin", env.FRONTEND_ORIGIN)
      .expect(200);
  }
});

test("TC03 - Google OAuth state and PKCE", async () => {
  const { agent, authorizationUrl, state } =
    await startGoogleLogin();

  try {
    const challenge =
      authorizationUrl.searchParams.get("code_challenge");

    const method =
      authorizationUrl.searchParams.get(
        "code_challenge_method"
      );

    assert.match(state, /^[a-f0-9]{64}$/);

    assert.ok(challenge);

    assert.equal(method, "S256");

    assert.equal(
      authorizationUrl.searchParams.has("code_verifier"),
      false
    );
  } finally {
    await agent
      .post("/api/auth/logout")
      .set("Origin", env.FRONTEND_ORIGIN)
      .expect(200);
  }
});

test("TC04 - Callback without session", async () => {
  const response = await request(app)
    .get("/api/auth/google/callback")
    .query({
      state: "invalid-state",
      code: "dummy-code",
    })
    .expect(400);

  assert.equal(
    response.body.error.code,
    "INVALID_OAUTH_STATE"
  );
});

test("TC05 - Reject mismatched OAuth state", async () => {
  const { agent } = await startGoogleLogin();

  try {
    const response = await agent
      .get("/api/auth/google/callback")
      .query({
        state: "wrong-state",
        code: "dummy-code",
      })
      .expect(400);

    assert.equal(
      response.body.error.code,
      "INVALID_OAUTH_STATE"
    );
  } finally {
    await agent
      .post("/api/auth/logout")
      .set("Origin", env.FRONTEND_ORIGIN)
      .expect(200);
  }
});

test("TC06 - Google login cancelled", async () => {
  const { agent, state } = await startGoogleLogin();

  try {
    const response = await agent
      .get("/api/auth/google/callback")
      .query({
        state,
        error: "access_denied",
      })
      .expect(400);

    assert.equal(
      response.body.error.code,
      "GOOGLE_LOGIN_CANCELLED"
    );
  } finally {
    await agent
      .post("/api/auth/logout")
      .set("Origin", env.FRONTEND_ORIGIN)
      .expect(200);
  }
});

test("TC07 - Missing authorization code", async () => {
  const { agent, state } = await startGoogleLogin();

  try {
    const response = await agent
      .get("/api/auth/google/callback")
      .query({ state })
      .expect(400);

    assert.equal(
      response.body.error.code,
      "MISSING_AUTHORIZATION_CODE"
    );
  } finally {
    await agent
      .post("/api/auth/logout")
      .set("Origin", env.FRONTEND_ORIGIN)
      .expect(200);
  }
});

test("TC08 - Reject untrusted logout origin", async () => {
  const response = await request(app)
    .post("/api/auth/logout")
    .set("Origin", "https://untrusted.example")
    .expect(403);

  assert.equal(
    response.body.error.code,
    "INVALID_ORIGIN"
  );
});

test("TC09 - Reject missing logout origin", async () => {
  const response = await request(app)
    .post("/api/auth/logout")
    .expect(403);

  assert.equal(
    response.body.error.code,
    "INVALID_ORIGIN"
  );
});

test("TC10 - Logout without existing session", async () => {
  const response = await request(app)
    .post("/api/auth/logout")
    .set("Origin", env.FRONTEND_ORIGIN)
    .expect(200);

  assert.equal(response.body.success, true);

  assert.equal(
    response.body.message,
    "Logout successful"
  );
});

test("TC11 - Removed protected test endpoint", async () => {
  await request(app)
    .get("/api/auth/protected")
    .expect(404);
});

async function createTestUser(
  t: TestContext,
  isActive = true
) {
  const user = await prisma.user.create({
    data: {
      email: `test-${randomUUID()}@example.com`,
      name: "Authentication Test User",
      role: "STUDENT",
      isActive,
    },
  });

  t.after(async () => {
    await prisma.user.deleteMany({
      where: {
        id: user.id,
      },
    });
  });

  return user;
}

async function createTestSession(
  t: TestContext,
  userId: string
) {
  const testApp = express();

  testApp.use(sessionMiddleware);

  let sessionId: string | undefined;

  testApp.post("/session", (req, res) => {
    req.session.userId = userId;

    sessionId = req.sessionID;

    res.status(200).json({
      success: true,
    });
  });

  t.after(async () => {
    if (sessionId) {
      await prisma.session.deleteMany({
        where: {
          sid: sessionId,
        },
      });
    }
  });

  const response = await request(testApp)
    .post("/session")
    .expect(200);

  const cookies = response.headers["set-cookie"];

  assert.ok(Array.isArray(cookies));

  const sessionCookie = cookies.find(
    (cookie: string) =>
      cookie.startsWith(`${env.SESSION_COOKIE_NAME}=`)
  );

  assert.ok(sessionCookie);

  const cookie = sessionCookie.split(";")[0];

  assert.ok(cookie);

  return cookie;
}

test("TC12 - Authenticated user can access profile",
  async (t) => {
    const user = await createTestUser(t);

    const cookie = await createTestSession(
      t,
      user.id
    );

    const response = await request(app)
      .get("/api/users/me")
      .set("Cookie", cookie)
      .expect(200);

    assert.equal(response.body.success, true);

    assert.deepEqual(response.body.user, {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  }
);

test("TC13 - Different users have isolated sessions",
  async (t) => {
    const userA = await createTestUser(t);
    const userB = await createTestUser(t);

    const cookieA = await createTestSession(t, userA.id);
    const cookieB = await createTestSession(t, userB.id);

    const responseA = await request(app)
      .get("/api/users/me")
      .set("Cookie", cookieA)
      .expect(200);

    const responseB = await request(app)
      .get("/api/users/me")
      .set("Cookie", cookieB)
      .expect(200);

    assert.equal(responseA.body.user.id, userA.id);
    assert.equal(responseB.body.user.id, userB.id);

    assert.notEqual(
      responseA.body.user.id,
      responseB.body.user.id
    );
  }
);

test("TC14 - Same user can have multiple sessions",
  async (t) => {
    const user = await createTestUser(t);

    const cookieA = await createTestSession(t, user.id);
    const cookieB = await createTestSession(t, user.id);

    assert.ok(cookieA !== cookieB);

    const responseA = await request(app)
      .get("/api/users/me")
      .set("Cookie", cookieA)
      .expect(200);

    const responseB = await request(app)
      .get("/api/users/me")
      .set("Cookie", cookieB)
      .expect(200);

    assert.equal(responseA.body.user.id, user.id);
    assert.equal(responseB.body.user.id, user.id);
  }
);

test("TC15 - Logout invalidates the old session",
  async (t) => {
    const user = await createTestUser(t);

    const cookie = await createTestSession(t, user.id);

    await request(app)
      .get("/api/users/me")
      .set("Cookie", cookie)
      .expect(200);

    await request(app)
      .post("/api/auth/logout")
      .set("Origin", env.FRONTEND_ORIGIN)
      .set("Cookie", cookie)
      .expect(200);

    const response = await request(app)
      .get("/api/users/me")
      .set("Cookie", cookie)
      .expect(401);

    assert.equal(
      response.body.error.code,
      "UNAUTHENTICATED"
    );
  }
);

test("TC16 - Logout affects only the current session",
  async (t) => {
    const user = await createTestUser(t);

    const cookieA = await createTestSession(t, user.id);
    const cookieB = await createTestSession(t, user.id);

    await request(app)
      .post("/api/auth/logout")
      .set("Origin", env.FRONTEND_ORIGIN)
      .set("Cookie", cookieA)
      .expect(200);

    await request(app)
      .get("/api/users/me")
      .set("Cookie", cookieA)
      .expect(401);

    const responseB = await request(app)
      .get("/api/users/me")
      .set("Cookie", cookieB)
      .expect(200);

    assert.equal(responseB.body.user.id, user.id);
  }
);

test("TC17 - Disabled account loses access",
  async (t) => {
    const user = await createTestUser(t);

    const cookie = await createTestSession(t, user.id);

    await request(app)
      .get("/api/users/me")
      .set("Cookie", cookie)
      .expect(200);

    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        isActive: false,
      },
    });

    const response = await request(app)
      .get("/api/users/me")
      .set("Cookie", cookie)
      .expect(403);

    assert.equal(
      response.body.error.code,
      "ACCOUNT_DISABLED"
    );

    await request(app)
      .get("/api/users/me")
      .set("Cookie", cookie)
      .expect(401);
  }
);