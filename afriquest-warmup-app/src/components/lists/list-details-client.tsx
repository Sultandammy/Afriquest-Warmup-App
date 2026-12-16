"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { IList } from "@/types/list.types";
import { IItem } from "@/types/item.types";

import {
  createItem,
  updateItem,
  deleteItem,
} from "@/app/api/actions/items.action";
import { updateList, deleteList } from "@/app/api/actions/list.action";

interface ListDetailsProps {
  list: IList;
  initialItems: IItem[];
}

export default function ListDetailsClient({
  list,
  initialItems,
}: ListDetailsProps) {
  const router = useRouter();

  const [items, setItems] = useState(initialItems);
  const [listName, setListName] = useState(list.name);
  const [renaming, setRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(list.name);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isPending, startTransition] = useTransition();

  const completedCount = items.filter((item) => item.is_completed).length;
  const openCount = items.length - completedCount;

  const show = (text: string, error = false) => {
    setMessage(text);
    setIsError(error);
  };

  const handleRenameList = () => {
    if (!renameValue.trim()) {
      show("List name cannot be empty.", true);
      return;
    }

    startTransition(async () => {
      const response = await updateList({
        id: list.id,
        name: renameValue.trim(),
      });

      if (!response.success) {
        show(response.message, true);
        return;
      }

      setListName(renameValue.trim());
      setRenaming(false);
      show("List renamed.");
      router.refresh();
    });
  };

  const handleDeleteList = () => {
    const ok = window.confirm(
      `Delete "${listName}" and all of its tasks? This cannot be undone.`,
    );
    if (!ok) return;

    startTransition(async () => {
      const response = await deleteList(list.id);

      if (!response.success) {
        show(response.message, true);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    });
  };

  const handleCreateItem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    show("");

    startTransition(async () => {
      const response = await createItem({
        list_id: list.id,
        name,
        description: "",
      });

      if (!response.success || !response.data) {
        show(response.message, true);
        return;
      }

      setItems((previous) => [response.data!, ...previous]);
      setName("");
      show("Task added.");
      router.refresh();
    });
  };

  const handleToggleItem = (item: IItem) => {
    startTransition(async () => {
      const response = await updateItem({
        id: item.id,
        list_id: list.id,
        is_completed: !item.is_completed,
      });

      if (!response.success || !response.data) {
        show(response.message, true);
        return;
      }

      setItems((previous) =>
        previous.map((current) =>
          current.id === item.id ? response.data! : current,
        ),
      );

      router.refresh();
    });
  };

  const handleUpdateItem = (itemId: string) => {
    if (!editingName.trim()) {
      show("Task name cannot be empty.", true);
      return;
    }

    startTransition(async () => {
      const response = await updateItem({
        id: itemId,
        list_id: list.id,
        name: editingName,
      });

      if (!response.success || !response.data) {
        show(response.message, true);
        return;
      }

      setItems((previous) =>
        previous.map((item) => (item.id === itemId ? response.data! : item)),
      );

      setEditingId(null);
      setEditingName("");
      show("");
      router.refresh();
    });
  };

  const handleDeleteItem = (itemId: string) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    startTransition(async () => {
      const response = await deleteItem(itemId, list.id);

      if (!response.success) {
        show(response.message, true);
        return;
      }

      setItems((previous) => previous.filter((item) => item.id !== itemId));
      show("Task deleted.");
      router.refresh();
    });
  };

  return (
    <div className="aq-page">
      <Link href="/dashboard" className="aq-back">
        ← Back to Dashboard
      </Link>

      <div className="aq-list-head">
        {renaming ? (
          <div className="aq-rename">
            <input
              className="aq-input"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              maxLength={100}
              autoFocus
              aria-label="New list name"
            />
            <div className="aq-actions">
              <button
                className="aq-btn aq-btn-small"
                onClick={handleRenameList}
                disabled={isPending}
              >
                Save
              </button>
              <button
                className="aq-btn aq-btn-ghost aq-btn-small"
                onClick={() => setRenaming(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <h1>{listName}</h1>
        )}

        <div className="aq-badges" style={{ marginTop: 14 }}>
          <span className="aq-badge aq-badge-open">{openCount} open</span>
          <span className="aq-badge">{completedCount} done</span>
          <span className="aq-badge">{items.length} total</span>
        </div>

        {!renaming && (
          <div className="aq-actions" style={{ marginTop: 14 }}>
            <button
              className="aq-btn aq-btn-ghost aq-btn-small"
              onClick={() => {
                setRenameValue(listName);
                setRenaming(true);
              }}
              disabled={isPending}
            >
              Rename list
            </button>
            <button
              className="aq-btn aq-btn-danger aq-btn-small"
              onClick={handleDeleteList}
              disabled={isPending}
            >
              Delete list
            </button>
          </div>
        )}
      </div>

      <section className="aq-panel">
        <h2>Add a New Task</h2>

        <form onSubmit={handleCreateItem} className="aq-inline-form">
          <input
            className="aq-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="What do you need to do?"
            maxLength={250}
            aria-label="Task name"
          />

          <button
            type="submit"
            disabled={isPending || !name.trim()}
            className="aq-btn"
          >
            {isPending ? "Working..." : "Add Task"}
          </button>
        </form>
      </section>

      <section className="aq-panel">
        <h2>Tasks</h2>

        {message && (
          <p
            className={isError ? "aq-msg aq-msg-error" : "aq-msg"}
            style={{ marginBottom: 12 }}
          >
            {message}
          </p>
        )}

        {items.length === 0 ? (
          <div className="aq-empty">
            <h3>No tasks in this list yet</h3>
            <p>Add your first task above.</p>
          </div>
        ) : (
          <div className="aq-tasks">
            {items.map((item) => (
              <div
                key={item.id}
                className={
                  item.is_completed ? "aq-task aq-task-done" : "aq-task"
                }
              >
                <div className="aq-task-main">
                  <input
                    type="checkbox"
                    checked={item.is_completed}
                    disabled={isPending}
                    onChange={() => handleToggleItem(item)}
                    aria-label={`Mark "${item.name}" as done`}
                  />

                  {editingId === item.id ? (
                    <input
                      className="aq-input aq-task-edit"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      maxLength={250}
                      autoFocus
                      aria-label="Task name"
                    />
                  ) : (
                    <p className="aq-task-name">{item.name}</p>
                  )}
                </div>

                <div className="aq-actions">
                  {editingId === item.id ? (
                    <>
                      <button
                        className="aq-btn aq-btn-small"
                        onClick={() => handleUpdateItem(item.id)}
                        disabled={isPending}
                      >
                        Save
                      </button>
                      <button
                        className="aq-btn aq-btn-ghost aq-btn-small"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      className="aq-btn aq-btn-ghost aq-btn-small"
                      onClick={() => {
                        setEditingId(item.id);
                        setEditingName(item.name);
                      }}
                      disabled={isPending}
                    >
                      Edit
                    </button>
                  )}

                  <button
                    className="aq-btn aq-btn-danger aq-btn-small"
                    onClick={() => handleDeleteItem(item.id)}
                    disabled={isPending}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
