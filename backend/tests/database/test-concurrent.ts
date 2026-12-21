import "dotenv/config";
import { Client } from "pg";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";

// ===============================
// 1. SEED ID
// ===============================

function seedId(number: number): string {
  return `00000000-0000-4000-8000-${String(number).padStart(12, "0")}`;
}

// ===============================
// 2. TEST USERS
// ===============================

const students = [
  {
    name: "Film",
    userId: seedId(1),
    appointmentId: randomUUID(),
  },
  {
    name: "Mark",
    userId: seedId(2),
    appointmentId: randomUUID(),
  },
  {
    name: "John",
    userId: seedId(3),
    appointmentId: randomUUID(),
  },
];

// Counselor A: 11:00 - 12:00
const slotId = seedId(203);

// ===============================
// 3. BOOKING FUNCTION
// ===============================

async function bookSlot(
  client: Client,
  student: (typeof students)[number]
) {
  const result = await client.query(
    `INSERT INTO "Appointment"
     ("id", "studentId", "slotId", "status", "updatedAt")
     VALUES ($1, $2, $3, 'PENDING', NOW())
     RETURNING "id", "studentId", "status"`,
    [
      student.appointmentId,
      student.userId,
      slotId,
    ]
  );

  return result.rows[0];
}

// ===============================
// 4. MAIN
// ===============================

async function main() {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Testing is only allowed in development");
  }

  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not defined");
  }

  const config = {
    connectionString: process.env.DATABASE_URL,
  };

  const clients = students.map(() => new Client(config));

  const controlClient = new Client(config);

  await controlClient.connect();

  let testStarted = false;

  try {
    console.log("===== CONCURRENT BOOKING TEST =====");

    // Connect all students

    await Promise.all(
      clients.map((client) => client.connect())
    );

    console.log("3 student connections established");

    // Check slot availability

    const availability = await Promise.all(
      clients.map((client) =>
        client.query(
          `SELECT "id"
           FROM "AvailabilitySlot"
           WHERE "id" = $1
           AND "isBlocked" = false
           AND NOT EXISTS (
             SELECT 1
             FROM "Appointment"
             WHERE "slotId" = $1
             AND "status" IN ('PENDING', 'CONFIRMED')
           )`,
          [slotId]
        )
      )
    );

    availability.forEach((result, index) => {
      assert.equal(
        result.rowCount,
        1,
        "Test slot does not exist or is already booked"
      );

      console.log(`${students[index]!.name}: Slot available`);
    });

    console.log("\nStarting simultaneous booking...");

    // ===============================
    // 5. CONCURRENT BOOKING
    // ===============================

    testStarted = true;

    const results = await Promise.allSettled(
      students.map((student, index) =>
        bookSlot(clients[index]!, student)
      )
    );

    // ===============================
    // 6. CHECK RESULTS
    // ===============================

    let successCount = 0;
    let rejectedCount = 0;

    console.log("\n===== BOOKING RESULTS =====");

    results.forEach((result, index) => {
      const student = students[index]!;

      if (result.status === "fulfilled") {
        successCount++;

        console.log(`✅ ${student.name}: Booking successful`);
      } else {
        const error = result.reason as {
          code?: string;
          constraint?: string;
        };

        assert.equal(error.code, "23505");

        assert.equal(
          error.constraint,
          "appointment_one_active_per_slot"
        );

        rejectedCount++;

        console.log(`❌ ${student.name}: Slot already booked`);
      }
    });

    // ===============================
    // 7. VERIFY DATABASE
    // ===============================

    const verification = await controlClient.query(
      `SELECT "studentId", "status"
       FROM "Appointment"
       WHERE "slotId" = $1
       AND "status" IN ('PENDING', 'CONFIRMED')`,
      [slotId]
    );

    console.log("\n===== SUMMARY =====");

    console.log("Successful bookings:", successCount);
    console.log("Rejected bookings:", rejectedCount);
    console.log("Active bookings in database:", verification.rowCount);

    assert.equal(successCount, 1);
    assert.equal(rejectedCount, 2);
    assert.equal(verification.rowCount, 1);

    const winner = students.find(
      (student) =>
        student.userId === verification.rows[0].studentId
    );

    assert.ok(winner);

    console.log("Winner:", winner.name);

    console.log("\n✅ CONCURRENT BOOKING TEST PASSED");
  } finally {
    try {
      // ===============================
      // 8. CLEANUP
      // ===============================

      if (testStarted) {
        const appointmentIds = students.map(
          (student) => student.appointmentId
        );

        const cleanup = await controlClient.query(
          `DELETE FROM "Appointment"
           WHERE "id" = ANY($1::uuid[])
           AND "slotId" = $2`,
          [appointmentIds, slotId]
        );

        console.log("\nTest appointments removed:", cleanup.rowCount);
      }
    } finally {
      await Promise.allSettled([
        ...clients.map((client) => client.end()),
        controlClient.end(),
      ]);

      console.log("All connections closed");
    }
  }
}

main().catch((error) => {
  console.error("❌ CONCURRENT BOOKING TEST FAILED:", error);
  process.exitCode = 1;
});