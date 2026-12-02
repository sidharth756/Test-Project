import type {
  Comment,
  CreateProjectPayload,
  CreateTaskPayload,
  Project,
  Task,
  UpdateTaskPayload,
  User,
} from "../types/api";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export const api = {
  getUsers: () => request<{ users: User[] }>("/users"),
  createUser: (payload: { name: string; email: string; role?: "admin" | "member" }) =>
    request<{ user: User }>("/users", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getProjects: (status?: string) =>
    request<{ projects: Project[] }>(
      status ? `/projects?status=${encodeURIComponent(status)}` : "/projects"
    ),
  createProject: (payload: CreateProjectPayload) =>
    request<{ project: Project }>("/projects", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deleteProject: (id: string) =>
    request<void>(`/projects/${id}`, { method: "DELETE" }),

  getTasks: (projectId?: string) =>
    request<{ tasks: Task[] }>(
      projectId ? `/tasks?projectId=${encodeURIComponent(projectId)}` : "/tasks"
    ),
  createTask: (payload: CreateTaskPayload) =>
    request<{ task: Task }>("/tasks", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateTask: (id: string, payload: UpdateTaskPayload) =>
    request<{ task: Task }>(`/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteTask: (id: string) =>
    request<void>(`/tasks/${id}`, { method: "DELETE" }),
  addComment: (taskId: string, payload: { body: string; authorId: string }) =>
    request<{ comment: Comment }>(`/tasks/${taskId}/comments`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

