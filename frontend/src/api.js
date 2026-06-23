const BASE_URL = "http://localhost:8000";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Request failed");
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  getTodos: () => request("/todos"),
  createTodo: (data) => request("/todos", { method: "POST", body: JSON.stringify(data) }),
  updateTodo: (id, data) => request(`/todos/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  toggleTodo: (id) => request(`/todos/${id}/toggle`, { method: "PATCH" }),
  deleteTodo: (id) => request(`/todos/${id}`, { method: "DELETE" }),
};
