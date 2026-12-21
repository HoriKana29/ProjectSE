import { useEffect, useState } from "react";
import { io } from "socket.io-client";

type DashboardPageProps = {
  onLogout: () => void;
};

export default function DashboardPage({ onLogout }: DashboardPageProps) {
  const [message, setMessage] = useState("กำลังเชื่อมต่อ Backend…");

  useEffect(() => {
    const socket = io("http://localhost:3000", {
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