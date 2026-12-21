import { prisma } from "../src/config/prisma.js";

function seedId(number: number): string {
  return `00000000-0000-4000-8000-${String(number).padStart(12, "0")}`;
}

async function main() {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Database seeding is only allowed in development");
  }

  console.log("Starting database seed...");

  await prisma.$transaction(async (tx) => {
    // =========================
    // 1. USERS
    // =========================

    await tx.user.createMany({
      data: [
        {
          id: seedId(1),
          name: "Film",
          email: "film@example.com",
          role: "STUDENT",
        },
        {
          id: seedId(2),
          name: "Mark",
          email: "mark@example.com",
          role: "STUDENT",
        },
        {
          id: seedId(3),
          name: "John",
          email: "john@example.com",
          role: "STUDENT",
        },
        {
          id: seedId(4),
          name: "Counselor A",
          email: "counselor-a@example.com",
          role: "COUNSELOR",
        },
        {
          id: seedId(5),
          name: "Counselor B",
          email: "counselor-b@example.com",
          role: "COUNSELOR",
        },
      ],
      skipDuplicates: true,
    });

    console.log("Users processed");

    // =========================
    // 2. COUNSELOR PROFILES
    // =========================

    await tx.counselorProfile.createMany({
      data: [
        {
          id: seedId(101),
          userId: seedId(4),
          displayName: "Counselor A",
          specialty: "การจัดการความเครียด",
          description: "ข้อมูลผู้ให้คำปรึกษาจำลอง A",
        },
        {
          id: seedId(102),
          userId: seedId(5),
          displayName: "Counselor B",
          specialty: "การปรับตัวและการเรียน",
          description: "ข้อมูลผู้ให้คำปรึกษาจำลอง B",
        },
      ],
      skipDuplicates: true,
    });

    console.log("Counselor profiles processed");

    // =========================
    // 3. AVAILABILITY SLOTS
    // =========================

    const hours = [9, 10, 11, 13, 14];

    const slots = [];

    const date = "2027-01-15";

    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < hours.length; j++) {
        const hour = hours[j]!;

        const startTime = new Date(
          `${date}T${String(hour).padStart(2, "0")}:00:00+07:00`
        );

        const endTime = new Date(
          startTime.getTime() + 60 * 60 * 1000
        );

        slots.push({
          id: seedId(201 + i * 5 + j),
          counselorId: seedId(101 + i),
          startTime,
          endTime,
        });
      }
    }

    await tx.availabilitySlot.createMany({
      data: slots,
      skipDuplicates: true,
    });

    console.log("Availability slots processed");

    // =========================
    // 4. APPOINTMENTS
    // =========================

    await tx.appointment.createMany({
      data: [
        {
          id: seedId(301),
          studentId: seedId(1),
          slotId: seedId(201),
          status: "PENDING",
        },
        {
          id: seedId(302),
          studentId: seedId(2),
          slotId: seedId(202),
          status: "CONFIRMED",
        },
        {
          id: seedId(303),
          studentId: seedId(3),
          slotId: seedId(206),
          status: "REJECTED",
        },
      ],
      skipDuplicates: true,
    });

    console.log("Appointments processed");

    // =========================
    // 5. NOTIFICATIONS
    // =========================

    await tx.notification.createMany({
      data: [
        {
          id: seedId(401),
          userId: seedId(4),
          appointmentId: seedId(301),
          type: "APPOINTMENT_REQUESTED",
        },
        {
          id: seedId(402),
          userId: seedId(2),
          appointmentId: seedId(302),
          type: "APPOINTMENT_CONFIRMED",
        },
        {
          id: seedId(403),
          userId: seedId(3),
          appointmentId: seedId(303),
          type: "APPOINTMENT_REJECTED",
        },
      ],
      skipDuplicates: true,
    });

    console.log("Notifications processed");
  }, {
    timeout: 30000,
  });

  console.log("Database seed completed successfully");
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });