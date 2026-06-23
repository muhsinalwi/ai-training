import { useState } from "react";

export default function TodoItem({ todo, onToggle, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);
  const [description, setDescription] = useState(todo.description || "");

  function handleSave() {
    if (!title.trim()) return;
    onUpdate(todo.id, { title: title.trim(), description: description.trim() || null });
    setEditing(false);
  }

  function handleCancel() {
    setTitle(todo.title);
    setDescription(todo.description || "");
    setEditing(false);
  }

  if (editing) {
    return (
      <li className="todo-item editing">
        <input
          className="edit-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
        />
        <textarea
          className="edit-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          placeholder="Description (optional)"
        />
        <div className="edit-actions">
          <button className="btn-save" onClick={handleSave}>Save</button>
          <button className="btn-cancel" onClick={handleCancel}>Cancel</button>
        </div>
      </li>
    );
  }

  return (
    <li className={`todo-item ${todo.completed ? "completed" : ""}`}>
      <button
        className={`checkbox ${todo.completed ? "checked" : ""}`}
        onClick={() => onToggle(todo.id)}
        aria-label={todo.completed ? "Mark incomplete" : "Mark complete"}
      >
        {todo.completed && (
          <svg viewBox="0 0 12 10" fill="none">
            <path d="M1 5l3.5 3.5L11 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      <div className="todo-content" onDoubleClick={() => setEditing(true)}>
        <span className="todo-title">{todo.title}</span>
        {todo.description && <span className="todo-desc">{todo.description}</span>}
      </div>

      <div className="todo-actions">
        <button className="btn-edit" onClick={() => setEditing(true)} title="Edit">
          ✏️
        </button>
        <button className="btn-delete" onClick={() => onDelete(todo.id)} title="Delete">
          🗑️
        </button>
      </div>
    </li>
  );
}
