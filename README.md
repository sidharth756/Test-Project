# TaskFlow — Full-Stack Test App for `usemeld.dev`

A medium-level full-stack TypeScript application (**React + Vite** frontend, **Express + Zod** backend, **Prisma + SQLite** database) designed to test **Meld (`usemeld.dev`)** PR integration checks across frontend, backend, database models, and configuration.

## Project Structure

- `backend/prisma/schema.prisma` — `User`, `Project`, `Task`, and `Comment` models
- `backend/src/config/env.ts` — Zod-validated environment configuration (`PORT`, `DATABASE_URL`, `CORS_ORIGIN`, `API_PREFIX`)
- `backend/src/routes/` — REST endpoints (`/api/users`, `/api/projects`, `/api/tasks`, `/api/tasks/:id/comments`)
- `frontend/src/types/api.ts` — Typed frontend contracts matching backend responses/payloads
- `frontend/src/api/client.ts` — Typed `fetch` client calling backend endpoints
- `frontend/src/App.tsx` — Kanban task board UI

## Quick Start

1. Install dependencies:
   ```bash
   npm --prefix backend install
   npm --prefix frontend install
   ```
2. Push Prisma schema and seed SQLite database:
   ```bash
   npm run db:push
   npm run db:seed
   ```
3. Run backend & frontend in separate terminals:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```

## Suggested PR Scenarios to Test `usemeld.dev`

Push this repo to GitHub, connect the **Meld GitHub App**, and open PRs with any of these intentional breaking changes to verify Meld catches them:

1. **Request Body Mismatch**: Rename `title` to `summary` in `backend/src/routes/tasks.ts` (`createTaskSchema`) without updating `frontend/src/types/api.ts` (`CreateTaskPayload`) and `frontend/src/App.tsx`.
2. **Response Shape Change**: Change `res.json({ tasks })` to `res.json({ items: tasks })` in `backend/src/routes/tasks.ts` while `frontend/src/api/client.ts` still expects `{ tasks: Task[] }`.
3. **Database Model Drift**: Rename `priority` to `urgency` on `model Task` in `backend/prisma/schema.prisma` without updating `backend/src/routes/tasks.ts` or the frontend.
4. **Route Path Change**: Change `/api/projects` to `/api/workspaces` in `backend/src/index.ts` without updating `frontend/src/api/client.ts`.
5. **Config / Env Drift**: Change `API_PREFIX` default or `CORS_ORIGIN` in `backend/src/config/env.ts` / `frontend/vite.config.ts`.

