import "dotenv/config";
import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";

const app = express();
const httpServer = createServer(app);
const port = Number(process.env.PORT ?? 3000);

const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_ORIGIN ?? "http://localhost:5173",
  },
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

io.on("connection", (socket) => {
  socket.emit("welcome", "Backend ส่งข้อความมาถึงหน้าเว็บแล้ว 🎉");
});

httpServer.listen(port, "localhost", () => {
  console.log(`Backend running at http://localhost:${port}`);
});