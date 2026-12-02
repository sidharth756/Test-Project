import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db/prisma";

const router = Router();

const createTaskSchema = z.object({
  summary: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional().default("todo"),
  priority: z.enum(["low", "medium", "high"]).optional().default("medium"),
  dueDate: z.string().datetime().optional().nullable(),
  projectId: z.string().min(1),
  assigneeId: z.string().min(1).optional().nullable(),
});

const updateTaskSchema = createTaskSchema.omit({ projectId: true }).partial();

const createCommentSchema = z.object({
  body: z.string().min(1).max(1000),
  authorId: z.string().min(1),
});

router.get("/", async (req, res, next) => {
  try {
    const projectId =
      typeof req.query.projectId === "string" ? req.query.projectId : undefined;
    const status =
      typeof req.query.status === "string" ? req.query.status : undefined;

    const tasks = await prisma.task.findMany({
      where: {
        ...(projectId ? { projectId } : {}),
        ...(status ? { status } : {}),
      },
      orderBy: { createdAt: "desc" },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        comments: {
          orderBy: { createdAt: "asc" },
          include: {
            author: { select: { id: true, name: true } },
          },
        },
      },
    });

    res.json({ items: tasks });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { summary, ...rest } = createTaskSchema.parse(req.body);
    const task = await prisma.task.create({
      data: {
        ...rest,
        title: summary,
        dueDate: rest.dueDate ? new Date(rest.dueDate) : null,
      },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        comments: {
          include: { author: { select: { id: true, name: true } } },
        },
      },
    });
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const payload = updateTaskSchema.parse(req.body);
    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: {
        ...payload,
        dueDate:
          payload.dueDate === undefined
            ? undefined
            : payload.dueDate
              ? new Date(payload.dueDate)
              : null,
      },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        comments: {
          orderBy: { createdAt: "asc" },
          include: { author: { select: { id: true, name: true } } },
        },
      },
    });
    res.json({ task });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await prisma.task.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

router.post("/:id/comments", async (req, res, next) => {
  try {
    const payload = createCommentSchema.parse(req.body);
    const comment = await prisma.comment.create({
      data: {
        body: payload.body,
        authorId: payload.authorId,
        taskId: req.params.id,
      },
      include: {
        author: { select: { id: true, name: true } },
      },
    });
    res.status(201).json({ comment });
  } catch (err) {
    next(err);
  }
});

export default router;

