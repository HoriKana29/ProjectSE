import express from "express";
import cors from "cors";
import helmet from "helmet";

import { corsOptions } from "./config/cors.js";
import { sessionMiddleware } from "./config/session.js";

import router from "./routes/index.js";

import { notFoundHandler } from "./middlewares/not-found.middleware.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.use(helmet());

app.use(cors(corsOptions));

app.use(express.json());

app.use(sessionMiddleware);

app.use("/api", router);

app.use(notFoundHandler);

app.use(errorHandler);

export default app;