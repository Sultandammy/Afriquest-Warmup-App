import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPenToSquare, faTrash } from "@fortawesome/free-solid-svg-icons";
import { Todo } from "./Todo";

export const Todo = ({ task, deleteTodo, editTodo, toggleComplete }) => {
  return (
    <div className="Todo">
      {/* Task Name */}
      <p
        className={task.completed ? "completed" : "incompleted"}
        onClick={() => toggleComplete(task.id)}
      >
        {task.task}
      </p>

      {/* Action Icons */}
      <div className="todo-icons">
        <FontAwesomeIcon
          className="edit-icon"
          icon={faPenToSquare}
          title="Edit Task"
          onClick={() => editTodo(task.id)}
        />

        <FontAwesomeIcon
          className="delete-icon"
          icon={faTrash}
          title="Delete Task"
          onClick={() => deleteTodo(task.id)}
        />
      </div>
    </div>
  );
};
