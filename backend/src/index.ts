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

httpServer.listen(env.PORT, "localhost", () => {
  console.log(
    `Backend running at http://localhost:${env.PORT}`
  );
});