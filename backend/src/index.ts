import { env } from "./config/env.js";
import { corsOptions } from "./config/cors.js";

import { createServer } from "node:http";
import { Server } from "socket.io";

import app from "./app.js";

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: corsOptions,

  allowRequest: (req, callback) => {
    const isAllowed =
      req.headers.origin === env.FRONTEND_ORIGIN;

    callback(null, isAllowed);
  },
});

io.on("connection", (socket) => {
  socket.emit(
    "welcome",
    "Backend ส่งข้อความมาถึงหน้าเว็บแล้ว"
  );
});

// ต้อง bind 0.0.0.0 ไม่ใช่ "localhost"
// เพราะใน container คำว่า localhost คือ loopback ของตัว container เอง
// nginx จาก frontend container จะต่อเข้ามาไม่ได้เลย
httpServer.listen(env.PORT, "0.0.0.0", () => {
  console.log(
    `Backend listening on port ${env.PORT}`
  );
});