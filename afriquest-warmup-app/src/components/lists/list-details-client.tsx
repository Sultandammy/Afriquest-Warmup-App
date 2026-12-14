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
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const completedCount = items.filter((item) => item.is_completed).length;

  const pendingCount = items.length - completedCount;

  const handleCreateItem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");

    startTransition(async () => {
      const response = await createItem({
        list_id: list.id,
        name,
        description: "",
      });

      if (!response.success || !response.data) {
        setMessage(response.message);
        return;
      }

      setItems((previous) => [response.data!, ...previous]);
      setName("");
      setMessage("Item added successfully.");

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
        setMessage(response.message);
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
      setMessage("Item name cannot be empty.");
      return;
    }

    startTransition(async () => {
      const response = await updateItem({
        id: itemId,
        list_id: list.id,
        name: editingName,
      });

      if (!response.success || !response.data) {
        setMessage(response.message);
        return;
      }

      setItems((previous) =>
        previous.map((item) => (item.id === itemId ? response.data! : item)),
      );

      setEditingId(null);
      setEditingName("");
      setMessage("");

      router.refresh();
    });
  };

  const handleDeleteItem = (itemId: string) => {
    if (!window.confirm("Are you sure you want to delete this item?")) {
      return;
    }

    startTransition(async () => {
      const response = await deleteItem(itemId, list.id);

      if (!response.success) {
        setMessage(response.message);
        return;
      }

      setItems((previous) => previous.filter((item) => item.id !== itemId));

      setMessage("Item deleted successfully.");
      router.refresh();
    });
  };

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-8 md:px-10">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/dashboard"
          className="text-sm font-medium text-indigo-600 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        {/* List Header */}
        <div className="mb-8 mt-6 rounded-xl border bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-bold text-gray-900">{list.name}</h1>

          <div className="mt-4 flex flex-wrap gap-5 text-sm text-gray-500">
            <span>{items.length} Total Tasks</span>
            <span>{completedCount} Completed</span>
            <span>{pendingCount} Pending</span>
          </div>
        </div>

        {/* Add Item */}
        <section className="mb-8 rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Add a New Task
          </h2>

          <form
            onSubmit={handleCreateItem}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="What do you need to do?"
              required
              className="flex-1 rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
            />

            <button
              type="submit"
              disabled={isPending || !name.trim()}
              className="rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {isPending ? "Adding..." : "Add Task"}
            </button>
          </form>
        </section>

        {/* Items */}
        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-gray-900">Tasks</h2>

          {message && <p className="mb-4 text-sm text-gray-600">{message}</p>}

          {items.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-medium text-gray-800">
                No tasks in this list yet.
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Add your first task above.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center"
                >
                  <input
                    type="checkbox"
                    checked={item.is_completed}
                    disabled={isPending}
                    onChange={() => handleToggleItem(item)}
                    className="h-5 w-5 accent-indigo-600"
                  />

                  <div className="min-w-0 flex-1">
                    {editingId === item.id ? (
                      <input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="w-full rounded border px-3 py-2 outline-none focus:border-indigo-500"
                        autoFocus
                      />
                    ) : (
                      <p
                        className={`font-medium ${
                          item.is_completed
                            ? "text-gray-400 line-through"
                            : "text-gray-800"
                        }`}
                      >
                        {item.name}
                      </p>
                    )}

                    {item.description && (
                      <p className="mt-1 text-sm text-gray-500">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {editingId === item.id ? (
                      <>
                        <button
                          onClick={() => handleUpdateItem(item.id)}
                          disabled={isPending}
                          className="text-sm font-medium text-green-600"
                        >
                          Save
                        </button>

                        <button
                          onClick={() => setEditingId(null)}
                          className="text-sm text-gray-500"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingId(item.id);
                          setEditingName(item.name);
                        }}
                        className="text-sm font-medium text-indigo-600"
                      >
                        Edit
                      </button>
                    )}

                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      disabled={isPending}
                      className="text-sm font-medium text-red-600"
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
    </main>
  );
}
