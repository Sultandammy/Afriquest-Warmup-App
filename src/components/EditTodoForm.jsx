import React, { useState } from "react";

export const EditTodoForm = ({ editTodo, task }) => {
  const [value, setValue] = useState(task.task);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!value.trim()) return;

    // Update the existing task
    editTodo(value.trim(), task.id);
  };

  return (
    <form onSubmit={handleSubmit} className="TodoForm">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="todo-input"
        placeholder="Update task"
        autoFocus
      />

      <button type="submit" className="todo-btn">
        Update Task
      </button>
    </form>
  );
};
