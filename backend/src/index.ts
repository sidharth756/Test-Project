import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import projectRoutes from "./routes/projects";
import taskRoutes from "./routes/tasks";
import userRoutes from "./routes/users";

const app = express();

app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use(`${env.API_PREFIX}/users`, userRoutes);
app.use(`${env.API_PREFIX}/projects`, projectRoutes);
app.use(`${env.API_PREFIX}/tasks`, taskRoutes);

app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`TaskFlow backend listening on http://localhost:${env.PORT}${env.API_PREFIX}`);
});

