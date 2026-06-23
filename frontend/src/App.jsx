import { useState, useEffect } from "react";
import { api } from "./api";
import TodoForm from "./components/TodoForm";
import TodoList from "./components/TodoList";
import "./App.css";

function App() {
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    fetchTodos();
  }, []);

  async function fetchTodos() {
    try {
      const data = await api.getTodos();
      setTodos(data);
    } catch (e) {
      setError("Failed to load todos. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(title, description) {
    try {
      const todo = await api.createTodo({ title, description });
      setTodos((prev) => [todo, ...prev]);
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleToggle(id) {
    try {
      const updated = await api.toggleTodo(id);
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleUpdate(id, data) {
    try {
      const updated = await api.updateTodo(id, data);
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleDelete(id) {
    try {
      await api.deleteTodo(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (e) {
      setError(e.message);
    }
  }

  const filtered = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const counts = {
    all: todos.length,
    active: todos.filter((t) => !t.completed).length,
    completed: todos.filter((t) => t.completed).length,
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Todo App</h1>
        <p className="subtitle">FARM Stack · FastAPI + React + MongoDB</p>
        <button className="theme-toggle" onClick={() => setDark((d) => !d)}>
          {dark ? "☀️" : "🌙"}
          <span className="theme-toggle-label">{dark ? "Light" : "Dark"}</span>
        </button>
      </header>

      <main className="app-main">
        <TodoForm onSubmit={handleCreate} />

        {error && (
          <div className="error-banner" onClick={() => setError(null)}>
            {error} <span className="close">×</span>
          </div>
        )}

        <div className="filter-bar">
          {["all", "active", "completed"].map((f) => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              <span className="count">{counts[f]}</span>
            </button>
          ))}
        </div>

        {loading ? (
          <p className="state-msg">Loading...</p>
        ) : filtered.length === 0 ? (
          <p className="state-msg">No {filter !== "all" ? filter : ""} todos yet.</p>
        ) : (
          <TodoList
            todos={filtered}
            onToggle={handleToggle}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        )}
      </main>
    </div>
  );
}

export default App;
