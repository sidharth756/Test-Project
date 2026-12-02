import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1).default("file:./dev.db"),
  CORS_ORIGIN: z.string().min(1).default("http://localhost:5173"),
  API_PREFIX: z.string().startsWith("/").default("/api"),
});

export const env = envSchema.parse(process.env);

