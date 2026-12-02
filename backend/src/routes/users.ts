import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db/prisma";

const router = Router();

const createUserSchema = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email(),
  role: z.enum(["admin", "member"]).optional().default("member"),
});

router.get("/", async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const payload = createUserSchema.parse(req.body);
    const user = await prisma.user.create({
      data: payload,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
});

export default router;

