"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { IList } from "@/types/list.types";
import {
  createList,
  updateList,
  deleteList,
} from "@/app/api/actions/list.action";

interface DashboardClientProps {
  lists: IList[];
}

export default function DashboardClient({ lists }: DashboardClientProps) {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [isPending, startTransition] = useTransition();

  const totalLists = lists.length;

  const totalItems = lists.reduce(
    (total, list) => total + Number(list.items_count || 0),
    0,
  );

  const pendingItems = lists.reduce(
    (total, list) => total + Number(list.open_count || 0),
    0,
  );

  const completedItems = totalItems - pendingItems;

  const show = (text: string, error = false) => {
    setMessage(text);
    setIsError(error);
  };

  const handleCreateList = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    show("");

    startTransition(async () => {
      const response = await createList({ name, description });

      if (!response.success) {
        show(response.message, true);
        return;
      }

      setName("");
      setDescription("");
      show("List created successfully.");
      router.refresh();
    });
  };

  const handleRename = (id: string) => {
    if (!editingName.trim()) {
      show("List name cannot be empty.", true);
      return;
    }

    startTransition(async () => {
      const response = await updateList({ id, name: editingName.trim() });

      if (!response.success) {
        show(response.message, true);
        return;
      }

      setEditingId(null);
      setEditingName("");
      show("List renamed.");
      router.refresh();
    });
  };

  const handleDelete = (list: IList) => {
    const ok = window.confirm(
      `Delete "${list.name}" and all of its tasks? This cannot be undone.`,
    );
    if (!ok) return;

    startTransition(async () => {
      const response = await deleteList(list.id);

      if (!response.success) {
        show(response.message, true);
        return;
      }

      show("List deleted.");
      router.refresh();
    });
  };

  const percent = (list: IList) => {
    const total = Number(list.items_count || 0);
    const open = Number(list.open_count || 0);
    return total > 0 ? Math.round(((total - open) / total) * 100) : 0;
  };

  return (
    <div className="aq-page">
      <h1 className="aq-title">Dashboard</h1>
      <p className="aq-sub">
        Organize your tasks and keep track of your progress.
      </p>

      <div className="aq-stats">
        <div className="aq-stat">
          <span>Total Lists</span>
          <strong>{totalLists}</strong>
        </div>
        <div className="aq-stat">
          <span>Total Tasks</span>
          <strong>{totalItems}</strong>
        </div>
        <div className="aq-stat">
          <span>Completed</span>
          <strong>{completedItems}</strong>
        </div>
        <div className="aq-stat">
          <span>Open</span>
          <strong>{pendingItems}</strong>
        </div>
      </div>

      <section className="aq-panel">
        <h2>Create a New List</h2>

        <form onSubmit={handleCreateList} className="aq-form">
          <div>
            <label htmlFor="list-name">List Name</label>
            <input
              id="list-name"
              className="aq-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Work, Personal, Learning"
              maxLength={100}
            />
          </div>

          <div>
            <label htmlFor="list-desc">Description (optional)</label>
            <textarea
              id="list-desc"
              className="aq-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this list for?"
              maxLength={250}
            />
          </div>

          {message && (
            <p className={isError ? "aq-msg aq-msg-error" : "aq-msg"}>
              {message}
            </p>
          )}

          <div>
            <button
              type="submit"
              disabled={isPending || !name.trim()}
              className="aq-btn"
            >
              {isPending ? "Working..." : "Create List"}
            </button>
          </div>
        </form>
      </section>

      <section>
        <div className="aq-section-head">
          <h2>Your Lists</h2>
          <span>
            {totalLists} {totalLists === 1 ? "list" : "lists"}
          </span>
        </div>

        {lists.length === 0 ? (
          <div className="aq-empty">
            <h3>No lists yet</h3>
            <p>Create your first list to start organizing your tasks.</p>
          </div>
        ) : (
          <div className="aq-grid">
            {lists.map((list) => (
              <div key={list.id} className="aq-list-card">
                {editingId === list.id ? (
                  <div className="aq-rename">
                    <input
                      className="aq-input"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      maxLength={100}
                      autoFocus
                      aria-label="New list name"
                    />
                    <div className="aq-actions">
                      <button
                        className="aq-btn aq-btn-small"
                        onClick={() => handleRename(list.id)}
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
                    </div>
                  </div>
                ) : (
                  <Link href={`/lists/${list.id}`} className="aq-list-link">
                    <h3>{list.name}</h3>
                    {(list as IList & { description?: string }).description && (
                      <p>
                        {(list as IList & { description?: string }).description}
                      </p>
                    )}
                  </Link>
                )}

                <div className="aq-badges">
                  <span className="aq-badge aq-badge-open">
                    {Number(list.open_count || 0)} open
                  </span>
                  <span className="aq-badge">
                    {Number(list.items_count || 0) -
                      Number(list.open_count || 0)}{" "}
                    done
                  </span>
                </div>

                <div className="aq-progress" aria-label="Progress">
                  <div style={{ width: `${percent(list)}%` }} />
                </div>

                <div className="aq-actions">
                  <Link
                    href={`/lists/${list.id}`}
                    className="aq-btn aq-btn-ghost aq-btn-small"
                  >
                    Open
                  </Link>
                  <button
                    className="aq-btn aq-btn-ghost aq-btn-small"
                    onClick={() => {
                      setEditingId(list.id);
                      setEditingName(list.name);
                    }}
                    disabled={isPending}
                  >
                    Rename
                  </button>
                  <button
                    className="aq-btn aq-btn-danger aq-btn-small"
                    onClick={() => handleDelete(list)}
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
