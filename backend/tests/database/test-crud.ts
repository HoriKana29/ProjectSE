import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { prisma } from "../../src/config/prisma.js";

async function main() {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("CRUD testing is only allowed in development");
  }

  console.log("===== START CRUD TEST =====");

  const beforeCount = await prisma.user.count();

  console.log("Users before test:", beforeCount);

  await prisma.$transaction(async (tx) => {

    // =========================
    // 1. CREATE
    // =========================

    const newUser = await tx.user.create({
      data: {
        name: "Test User",
        email: `test-${randomUUID()}@example.com`,
      },
    });

    console.log("\n===== CREATE =====");
    console.table([newUser]);

    assert.equal(newUser.name, "Test User");
    assert.equal(newUser.role, "STUDENT");
    assert.equal(newUser.isActive, true);

    // =========================
    // 2. READ
    // =========================

    const foundUser = await tx.user.findUnique({
      where: {
        id: newUser.id,
      },
    });

    console.log("\n===== READ =====");
    console.table([foundUser]);

    assert.ok(foundUser);
    assert.equal(foundUser.id, newUser.id);

    // =========================
    // 3. UPDATE
    // =========================

    const updatedUser = await tx.user.update({
      where: {
        id: newUser.id,
      },
      data: {
        name: "Updated User",
      },
    });

    console.log("\n===== UPDATE =====");
    console.table([updatedUser]);

    assert.equal(updatedUser.name, "Updated User");

    // =========================
    // 4. DELETE
    // =========================

    const deletedUser = await tx.user.delete({
      where: {
        id: newUser.id,
      },
    });

    console.log("\n===== DELETE =====");
    console.log("Deleted User:", deletedUser.name);

    // =========================
    // 5. VERIFY
    // =========================

    const checkUser = await tx.user.findUnique({
      where: {
        id: newUser.id,
      },
    });

    console.log("\n===== VERIFY =====");
    console.log("User after deletion:", checkUser);

    assert.equal(checkUser, null);

  }, {
    timeout: 30000,
  });

  const afterCount = await prisma.user.count();

  console.log("\nUsers after test:", afterCount);

  console.log("\n===== CRUD TEST PASSED =====");
}

main()
  .catch((error) => {
    console.error("CRUD TEST FAILED:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });