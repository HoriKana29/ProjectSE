import { useEffect, useState } from "react";
import { io } from "socket.io-client";

type DashboardPageProps = {
  onLogout: () => void;
};

export default function DashboardPage({ onLogout }: DashboardPageProps) {
  const [message, setMessage] = useState("กำลังเชื่อมต่อ Backend…");

  useEffect(() => {
    // ไม่ระบุ URL = ต่อกลับไปที่ origin เดียวกับหน้าเว็บ
    // ตอน dev  : Vite dev server proxy /socket.io ไป http://localhost:3000 ให้
    // ตอน deploy: nginx ใน frontend container proxy ไป backend ให้
    // ห้าม hardcode URL เพราะ Vite ฝังค่าลงไฟล์ JS ตอน build แก้ทีหลังไม่ได้
    const socket = io({
      path: "/socket.io",
      autoConnect: false,
      transports: ["websocket"],
    });

    socket.on("welcome", (text: string) => setMessage(text));
    socket.on("connect_error", () => setMessage("เชื่อมต่อ Backend ไม่สำเร็จ"));
    socket.on("disconnect", () => setMessage("การเชื่อมต่อถูกตัด"));
    socket.connect();

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <main>
      <h1>Dashboard</h1>
      <p>{message}</p>
      <button onClick={onLogout}>ออกจากระบบ</button>
    </main>
  );
}