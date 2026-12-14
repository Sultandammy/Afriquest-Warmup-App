import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { Todo } from "./Todo";
import { TodoForm } from "./TodoForm";
import { EditTodoForm } from "./EditTodoForm";

import { v4 as uuidv4 } from "uuid";

import "./TodoWrapper.css";

export const TodoWrapper = () => {
  const navigate = useNavigate();

  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

  const storageKey = currentUser ? `todos_${currentUser.id}` : "todos";

  const [todos, setTodos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || "[]");
    } catch {
      return [];
    }
  });

  // Save tasks automatically
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(todos));
  }, [todos, storageKey]);

  // Add Todo
  const addTodo = (task) => {
    setTodos((prev) => [
      ...prev,
      {
        id: uuidv4(),
        task,
        completed: false,
        isEditing: false,
      },
    ]);
  };

  // Delete Todo
  const deleteTodo = (id) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  // Toggle Complete
  const toggleComplete = (id) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  };

  // Edit Todo
  const editTodo = (id) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, isEditing: !todo.isEditing } : todo,
      ),
    );
  };

  // Save Edited Todo
  const editTask = (task, id) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, task, isEditing: false } : todo,
      ),
    );
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    navigate("/", { replace: true });
  };

  // Task Statistics
  const openTasks = todos.filter((todo) => !todo.completed).length;
  const completedTasks = todos.filter((todo) => todo.completed).length;

  return (
    <div className="todo-container">
      <div className="todo-wrapper">
        <div className="flex justify-between items-center mb-5">
          <div>
            <h1 className="todo-heading">My Todo List</h1>
            <p className="text-sm text-gray-500">
              Welcome, {currentUser?.name || "User"}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-500 px-4 py-2 text-white hover:bg-red-600"
          >
            Logout
          </button>
        </div>

        <div className="todo-stats">
          <span>Total: {todos.length}</span>
          <span>Open: {openTasks}</span>
          <span>Done: {completedTasks}</span>
        </div>

        <TodoForm addTodo={addTodo} />

        {todos.map((todo) =>
          todo.isEditing ? (
            <EditTodoForm key={todo.id} editTodo={editTask} task={todo} />
          ) : (
            <Todo
              key={todo.id}
              task={todo}
              deleteTodo={deleteTodo}
              editTodo={editTodo}
              toggleComplete={toggleComplete}
            />
          ),
        )}

        {todos.length === 0 && (
          <p className="empty-message">No tasks yet. Add your first task!</p>
        )}

        <p className="open-count">
          You have {openTasks} open task(s) remaining.
        </p>
      </div>
    </div>
  );
};
