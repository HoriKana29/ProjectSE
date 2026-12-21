import { prisma } from "../../src/config/prisma.js";

async function main() {
  try {
    await prisma.$connect();

    console.log("Database connected successfully");

    // =========================
    // 1. COUNT RECORDS
    // =========================

    const userCount = await prisma.user.count();

    const accountCount = await prisma.account.count();

    const sessionCount = await prisma.session.count();

    const counselorCount = await prisma.counselorProfile.count();

    const slotCount = await prisma.availabilitySlot.count();

    const appointmentCount = await prisma.appointment.count();

    const notificationCount = await prisma.notification.count();

    console.log("\n===== DATABASE SUMMARY =====");

    console.table({
      User: userCount,
      Account: accountCount,
      Session: sessionCount,
      CounselorProfile: counselorCount,
      AvailabilitySlot: slotCount,
      Appointment: appointmentCount,
      Notification: notificationCount,
    });

    // =========================
    // 2. READ USERS
    // =========================

    const users = await prisma.user.findMany({
      select: {
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    console.log("\n===== USERS =====");

    console.table(users);

    // =========================
    // 3. READ APPOINTMENTS
    // =========================

    const appointments = await prisma.appointment.findMany({
      include: {
        student: true,
        slot: {
          include: {
            counselor: true,
          },
        },
      },
      orderBy: {
        id: "asc",
      },
    });

    console.log("\n===== APPOINTMENTS =====");

    console.table(
      appointments.map((appointment) => ({
        student: appointment.student.name,
        counselor: appointment.slot.counselor.displayName,
        startTime: appointment.slot.startTime.toLocaleString("th-TH", {
          timeZone: "Asia/Bangkok",
        }),
        status: appointment.status,
      }))
    );

    // =========================
    // 4. READ NOTIFICATIONS
    // =========================

    const notifications = await prisma.notification.findMany({
      include: {
        user: true,
      },
      orderBy: {
        id: "asc",
      },
    });

    console.log("\n===== NOTIFICATIONS =====");

    console.table(
      notifications.map((notification) => ({
        receiver: notification.user.name,
        type: notification.type,
        isRead: notification.readAt !== null,
      }))
    );
  } catch (error) {
    console.error("Database test failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();