"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { IList } from "@/types/list.types";
import { createList } from "@/app/api/actions/list.action";

interface DashboardClientProps {
  lists: IList[];
}

export default function DashboardClient({ lists }: DashboardClientProps) {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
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

  const handleCreateList = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");

    startTransition(async () => {
      const response = await createList({
        name,
        description,
      });

      if (!response.success) {
        setMessage(response.message);
        return;
      }

      setName("");
      setDescription("");
      setMessage("List created successfully.");

      router.refresh();
    });
  };

  return (
    <main className="min-h-screen bg-gray-50  px-5 py-8 md:px-10">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-gray-500">
            Organize your tasks and keep track of your progress.
          </p>
        </div>

        {/* Statistics */}
        <div className="mb-10 grid grid-cols-1  gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Lists" value={totalLists} />
          <StatCard title="Total Tasks" value={totalItems} />
          <StatCard title="Completed" value={completedItems} />
          <StatCard title="Pending" value={pendingItems} />
        </div>

        {/* Create List */}
        <section className="mb-10 rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">
            Create a New List
          </h2>

          <form onSubmit={handleCreateList} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                List Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Work, Personal, Learning"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Description
              </label>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What is this list for?"
                rows={3}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            {message && <p className="text-sm text-gray-600">{message}</p>}

            <button
              type="submit"
              disabled={isPending || !name.trim()}
              className="rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Creating..." : "Create List"}
            </button>
          </form>
        </section>

        {/* Lists */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Your Lists</h2>

            <span className="text-sm text-gray-500">
              {totalLists} {totalLists === 1 ? "list" : "lists"}
            </span>
          </div>

          {lists.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-white p-12 text-center">
              <h3 className="text-lg font-semibold text-gray-800">
                No lists yet
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Create your first list to start organizing your tasks.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {lists.map((list) => (
                <Link
                  key={list.id}
                  href={`/lists/${list.id}`}
                  className="rounded-xl border bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {list.name}
                    </h3>

                    <span className="text-indigo-600">→</span>
                  </div>

                  <p className="text-sm text-gray-500">
                    {Number(list.items_count || 0)} tasks
                  </p>

                  <div className="mt-4">
                    <div className="mb-2 flex justify-between text-xs text-gray-500">
                      <span>Progress</span>
                      <span>
                        {Number(list.items_count) > 0
                          ? Math.round(
                              ((Number(list.items_count) -
                                Number(list.open_count)) /
                                Number(list.items_count)) *
                                100,
                            )
                          : 0}
                        %
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{
                          width: `${
                            Number(list.items_count) > 0
                              ? ((Number(list.items_count) -
                                  Number(list.open_count)) /
                                  Number(list.items_count)) *
                                100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>
      <h3 className="mt-2 text-3xl font-bold text-gray-900">{value}</h3>
    </div>
  );
}
