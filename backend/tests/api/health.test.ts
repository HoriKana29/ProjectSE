import { test, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

import app from "../../src/app.js";
import { env } from "../../src/config/env.js";
import { prisma } from "../../src/config/prisma.js";

test("TC01 - Backend health check", async () => {
  const response = await request(app)
    .get("/api/health")
    .expect(200);

  assert.deepEqual(response.body, {
    status: "ok",
  });
});

test("TC02 - Database readiness", async () => {
  const response = await request(app)
    .get("/api/health/ready")
    .expect(200);

  assert.deepEqual(response.body, {
    ready: true,
    database: "connected",
  });
});

test("TC03 - Unknown endpoint", async () => {
  const response = await request(app)
    .get("/api/unknown")
    .expect(404);

  assert.equal(response.body.success, false);

  assert.equal(
    response.body.error.code,
    "ROUTE_NOT_FOUND"
  );
});

test("TC04 - Unsupported HTTP method", async () => {
  const response = await request(app)
    .post("/api/health")
    .expect(404);

  assert.equal(
    response.body.error.code,
    "ROUTE_NOT_FOUND"
  );
});

test("TC05 - Invalid JSON", async () => {
  const response = await request(app)
    .post("/api/health")
    .set("Content-Type", "application/json")
    .send("{invalid}")
    .expect(400);

  assert.equal(
    response.body.error.code,
    "INVALID_JSON"
  );
});

test("TC06 - Allowed CORS origin", async () => {
  const response = await request(app)
    .get("/api/health")
    .set("Origin", env.FRONTEND_ORIGIN)
    .expect(200);

  assert.equal(
    response.headers["access-control-allow-origin"],
    env.FRONTEND_ORIGIN
  );

  assert.equal(
    response.headers["access-control-allow-credentials"],
    "true"
  );
});

test("TC07 - Untrusted CORS origin", async () => {
  const untrustedOrigin = "https://untrusted.example";

  const response = await request(app)
    .get("/api/health")
    .set("Origin", untrustedOrigin);

  const allowedOrigin =
    response.headers["access-control-allow-origin"];

  assert.notEqual(allowedOrigin, untrustedOrigin);
  assert.notEqual(allowedOrigin, "*");
});

test("TC08 - Helmet security headers", async () => {
  const response = await request(app)
    .get("/api/health")
    .expect(200);

  assert.equal(
    response.headers["x-content-type-options"],
    "nosniff"
  );

  assert.equal(
    response.headers["x-frame-options"],
    "SAMEORIGIN"
  );

  assert.equal(
    response.headers["x-powered-by"],
    undefined
  );
});

after(async () => {
  await prisma.$disconnect();
});