import { FormEvent, useEffect, useState } from "react";
import { api } from "./api/client";
import type { Project, Task, TaskPriority, TaskStatus, User } from "./types/api";

const STATUSES: TaskStatus[] = ["todo", "in_progress", "done"];

export function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [newProjectName, setNewProjectName] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>("medium");
  const [newTaskAssigneeId, setNewTaskAssigneeId] = useState<string>("");

  async function loadInitialData() {
    try {
      setLoading(true);
      const [projRes, userRes] = await Promise.all([
        api.getProjects(),
        api.getUsers(),
      ]);
      setProjects(projRes.projects);
      setUsers(userRes.users);
      if (projRes.projects.length > 0 && !selectedProjectId) {
        setSelectedProjectId(projRes.projects[0].id);
      }
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }

  async function loadTasks(projectId: string) {
    if (!projectId) {
      setTasks([]);
      return;
    }
    try {
      const res = await api.getTasks(projectId);
      setTasks(res.tasks);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tasks");
    }
  }

  useEffect(() => {
    void loadInitialData();
  }, []);

  useEffect(() => {
    void loadTasks(selectedProjectId);
  }, [selectedProjectId]);

  async function handleCreateProject(e: FormEvent) {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    try {
      const { project } = await api.createProject({ name: newProjectName.trim() });
      setProjects((prev) => [project, ...prev]);
      setSelectedProjectId(project.id);
      setNewProjectName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create project");
    }
  }

  async function handleCreateTask(e: FormEvent) {
    e.preventDefault();
    if (!newTaskTitle.trim() || !selectedProjectId) return;
    try {
      const { task } = await api.createTask({
        title: newTaskTitle.trim(),
        projectId: selectedProjectId,
        priority: newTaskPriority,
        assigneeId: newTaskAssigneeId || null,
      });
      setTasks((prev) => [task, ...prev]);
      setNewTaskTitle("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create task");
    }
  }

  async function handleStatusChange(taskId: string, status: TaskStatus) {
    try {
      const { task } = await api.updateTask(taskId, { status });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? task : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update task");
    }
  }

  async function handleDeleteTask(taskId: string) {
    try {
      await api.deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete task");
    }
  }

  if (loading) {
    return <div className="container">Loading TaskFlow...</div>;
  }

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>TaskFlow</h1>
          <p className="subtitle">Full-stack TypeScript app for testing usemeld.dev</p>
        </div>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <div className="layout">
        <aside className="sidebar">
          <h2>Projects</h2>
          <form onSubmit={handleCreateProject} className="inline-form">
            <input
              type="text"
              placeholder="New project..."
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
            />
            <button type="submit">Add</button>
          </form>

          <ul className="project-list">
            {projects.map((p) => (
              <li key={p.id}>
                <button
                  className={p.id === selectedProjectId ? "active" : ""}
                  onClick={() => setSelectedProjectId(p.id)}
                >
                  <span>{p.name}</span>
                  <small>{p._count?.tasks ?? 0}</small>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <main className="board-area">
          {selectedProjectId ? (
            <>
              <form onSubmit={handleCreateTask} className="task-form">
                <input
                  type="text"
                  placeholder="Add a task..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                />
                <select
                  value={newTaskPriority}
                  onChange={(e) => setNewTaskPriority(e.target.value as TaskPriority)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <select
                  value={newTaskAssigneeId}
                  onChange={(e) => setNewTaskAssigneeId(e.target.value)}
                >
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
                <button type="submit">Create Task</button>
              </form>

              <div className="columns">
                {STATUSES.map((status) => (
                  <section key={status} className="column">
                    <h3>{status.replace("_", " ").toUpperCase()}</h3>
                    {tasks
                      .filter((t) => t.status === status)
                      .map((task) => (
                        <article key={task.id} className="card">
                          <div className="card-header">
                            <strong>{task.title}</strong>
                            <span className={`badge ${task.priority}`}>{task.priority}</span>
                          </div>
                          {task.assignee && (
                            <p className="assignee">Assignee: {task.assignee.name}</p>
                          )}
                          <div className="card-actions">
                            <select
                              value={task.status}
                              onChange={(e) =>
                                handleStatusChange(task.id, e.target.value as TaskStatus)
                              }
                            >
                              {STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              className="danger"
                              onClick={() => handleDeleteTask(task.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </article>
                      ))}
                  </section>
                ))}
              </div>
            </>
          ) : (
            <p>Select or create a project to manage tasks.</p>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;

