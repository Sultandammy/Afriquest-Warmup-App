import { redirect } from "next/navigation";
import Link from "next/link";

import { getListById } from "@/app/api/actions/list.action";
import { getListItems } from "@/app/api/actions/items.action";
import ListDetailsClient from "@/components/lists/list-details-client";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ListPage({ params }: PageProps) {
  const { id } = await params;

  const listsResponse = await getListById(id);

  if (!listsResponse.success) {
    if (listsResponse.message === "Unauthorized") {
      redirect("/login");
    }

    return (
      <div className="aq-page">
        <Link href="/dashboard" className="aq-back">
          ← Back to Dashboard
        </Link>
        <p className="aq-msg aq-msg-error">{listsResponse.message}</p>
      </div>
    );
  }

  const list = listsResponse.data!;

  const itemsResponse = await getListItems(id);

  if (!itemsResponse.success) {
    if (itemsResponse.message === "Unauthorized") {
      redirect("/login");
    }

    return (
      <div className="aq-page">
        <Link href="/dashboard" className="aq-back">
          ← Back to Dashboard
        </Link>
        <p className="aq-msg aq-msg-error">{itemsResponse.message}</p>
      </div>
    );
  }

  return (
    <ListDetailsClient list={list} initialItems={itemsResponse.data ?? []} />
  );
}
