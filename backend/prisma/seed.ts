import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.comment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  const alice = await prisma.user.create({
    data: { name: "Alice Chen", email: "alice@taskflow.dev", role: "admin" },
  });
  const bob = await prisma.user.create({
    data: { name: "Bob Patel", email: "bob@taskflow.dev", role: "member" },
  });

  const platformProject = await prisma.project.create({
    data: {
      name: "API Gateway v2",
      description: "Migrate core endpoints and add rate limiting",
      status: "active",
    },
  });

  const webProject = await prisma.project.create({
    data: {
      name: "Dashboard Redesign",
      description: "New analytics cards and task filters",
      status: "active",
    },
  });

  const t1 = await prisma.task.create({
    data: {
      title: "Add Zod request validation",
      description: "Validate incoming payloads on all POST/PATCH routes",
      status: "in_progress",
      priority: "high",
      projectId: platformProject.id,
      assigneeId: alice.id,
    },
  });

  await prisma.task.create({
    data: {
      title: "Configure CORS origins",
      description: "Restrict production origins via CORS_ORIGIN env var",
      status: "todo",
      priority: "medium",
      projectId: platformProject.id,
      assigneeId: bob.id,
    },
  });

  await prisma.task.create({
    data: {
      title: "Build Kanban status columns",
      description: "Support moving tasks between todo, in_progress, and done",
      status: "done",
      priority: "low",
      projectId: webProject.id,
      assigneeId: bob.id,
    },
  });

  await prisma.comment.create({
    data: {
      body: "Started with project and task routes; users route is next.",
      taskId: t1.id,
      authorId: alice.id,
    },
  });

  console.log("Seeded database with 2 users, 2 projects, 3 tasks, and 1 comment.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

