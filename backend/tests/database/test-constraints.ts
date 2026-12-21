import "dotenv/config";
import { Client } from "pg";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

// ===============================
// TEST HELPER
// ===============================

async function expectConstraint(
  testName: string,
  expectedCode: string,
  expectedConstraint: string,
  action: () => Promise<unknown>
) {
  await client.query("SAVEPOINT test_case");

  let caughtError: unknown;

  try {
    await action();
  } catch (error) {
    caughtError = error;
  } finally {
    await client.query("ROLLBACK TO SAVEPOINT test_case");
    await client.query("RELEASE SAVEPOINT test_case");
  }

  assert.ok(caughtError, `${testName}: Expected an error`);

  const dbError = caughtError as {
    code?: string;
    constraint?: string;
  };

  assert.equal(dbError.code, expectedCode);
  assert.equal(dbError.constraint, expectedConstraint);

  console.log(`✅ ${testName} PASSED`);
}

// ===============================
// MAIN
// ===============================

async function main() {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Testing is only allowed in development");
  }

  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not defined");
  }

  await client.connect();

  console.log("Database connected successfully");
  console.log("\n===== CONSTRAINT TESTING =====");

  await client.query("BEGIN");

  try {
    // ===============================
    // PREPARE TEST DATA
    // ===============================

    const studentA = randomUUID();
    const studentB = randomUUID();
    const counselorUserA = randomUUID();
    const counselorUserB = randomUUID();

    const counselorA = randomUUID();
    const counselorB = randomUUID();

    const slotId = randomUUID();
    const appointmentId = randomUUID();

    const email = `test-${studentA}@example.com`;

    await client.query(
      `INSERT INTO "User"
       ("id", "name", "email", "role", "updatedAt")
       VALUES
       ($1, 'Student A', $2, 'STUDENT', NOW()),
       ($3, 'Student B', $4, 'STUDENT', NOW()),
       ($5, 'Counselor A', $6, 'COUNSELOR', NOW()),
       ($7, 'Counselor B', $8, 'COUNSELOR', NOW())`,
      [
        studentA,
        email,
        studentB,
        `test-${studentB}@example.com`,
        counselorUserA,
        `test-${counselorUserA}@example.com`,
        counselorUserB,
        `test-${counselorUserB}@example.com`,
      ]
    );

    await client.query(
      `INSERT INTO "CounselorProfile"
       ("id", "userId", "displayName", "updatedAt")
       VALUES
       ($1, $2, 'Test Counselor A', NOW()),
       ($3, $4, 'Test Counselor B', NOW())`,
      [
        counselorA,
        counselorUserA,
        counselorB,
        counselorUserB,
      ]
    );

    const insertSlot = (
      id: string,
      counselorId: string,
      start: string,
      end: string
    ) => {
      return client.query(
        `INSERT INTO "AvailabilitySlot"
         ("id", "counselorId", "startTime", "endTime", "updatedAt")
         VALUES ($1, $2, $3, $4, NOW())`,
        [id, counselorId, start, end]
      );
    };

    const insertAppointment = (
      id: string,
      studentId: string
    ) => {
      return client.query(
        `INSERT INTO "Appointment"
         ("id", "studentId", "slotId", "updatedAt")
         VALUES ($1, $2, $3, NOW())`,
        [id, studentId, slotId]
      );
    };

    const time = (value: string) =>
      `2027-02-01T${value}:00+07:00`;

    await insertSlot(
      slotId,
      counselorA,
      time("09:00"),
      time("10:00")
    );

    console.log("Temporary test data created\n");

    // ===============================
    // TC01: DUPLICATE EMAIL
    // ===============================

    await expectConstraint(
      "TC01 Duplicate Email",
      "23505",
      "User_email_key",
      () =>
        client.query(
          `INSERT INTO "User"
           ("id", "name", "email", "updatedAt")
           VALUES ($1, 'Duplicate User', $2, NOW())`,
          [randomUUID(), email]
        )
    );

    // ===============================
    // TC02: INVALID FOREIGN KEY
    // ===============================

    await expectConstraint(
      "TC02 Invalid Foreign Key",
      "23503",
      "Account_userId_fkey",
      () =>
        client.query(
          `INSERT INTO "Account"
           ("id", "userId", "provider", "providerAccountId")
           VALUES ($1, $2, 'GOOGLE', $3)`,
          [randomUUID(), randomUUID(), randomUUID()]
        )
    );

    // ===============================
    // TC03: INVALID TIME
    // ===============================

    await expectConstraint(
      "TC03 Invalid Time",
      "23514",
      "availability_slot_valid_time",
      () =>
        insertSlot(
          randomUUID(),
          counselorA,
          time("13:00"),
          time("12:00")
        )
    );

    // ===============================
    // TC04: OVERLAPPING SLOT
    // ===============================

    await expectConstraint(
      "TC04 Overlapping Slot",
      "23P01",
      "availability_slot_no_overlap",
      () =>
        insertSlot(
          randomUUID(),
          counselorA,
          time("09:30"),
          time("10:30")
        )
    );

    // ===============================
    // TC05: DIFFERENT COUNSELOR
    // ===============================

    await insertSlot(
      randomUUID(),
      counselorB,
      time("09:00"),
      time("10:00")
    );

    console.log("✅ TC05 Different Counselor PASSED");

    // ===============================
    // TC06: DUPLICATE PENDING
    // ===============================

    await insertAppointment(appointmentId, studentA);

    await expectConstraint(
      "TC06 Duplicate Pending Booking",
      "23505",
      "appointment_one_active_per_slot",
      () => insertAppointment(randomUUID(), studentB)
    );

    // ===============================
    // TC07: DUPLICATE CONFIRMED
    // ===============================

    await client.query(
      `UPDATE "Appointment"
       SET "status" = 'CONFIRMED', "updatedAt" = NOW()
       WHERE "id" = $1`,
      [appointmentId]
    );

    await expectConstraint(
      "TC07 Duplicate Confirmed Booking",
      "23505",
      "appointment_one_active_per_slot",
      () => insertAppointment(randomUUID(), studentB)
    );

    // ===============================
    // TC08: BOOK AFTER CANCELLATION
    // ===============================

    await client.query(
      `UPDATE "Appointment"
       SET "status" = 'CANCELLED',
           "cancelledAt" = NOW(),
           "updatedAt" = NOW()
       WHERE "id" = $1`,
      [appointmentId]
    );

    await insertAppointment(randomUUID(), studentB);

    console.log("✅ TC08 Book After Cancellation PASSED");

    // ===============================
    // TC09: ADJACENT SLOT
    // ===============================

    await insertSlot(
      randomUUID(),
      counselorA,
      time("10:00"),
      time("11:00")
    );

    console.log("✅ TC09 Adjacent Slot PASSED");

    console.log("\n===== ALL 9 TESTS PASSED =====");
  } finally {
    await client.query("ROLLBACK");

    console.log("Temporary test data rolled back");
  }
}

main()
  .catch((error) => {
    console.error("❌ CONSTRAINT TEST FAILED:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.end();
  });