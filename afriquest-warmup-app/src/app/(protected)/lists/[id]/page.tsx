import { redirect, notFound } from "next/navigation";

import { getListById, getUserLists } from "@/app/api/actions/list.action";
import { getListItems } from "@/app/api/actions/items.action";
import ListDetailsClient from "@/components/lists/list-details-client";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ListPage({ params }: PageProps) {
  const { id } = await params;

  const listsResponse = await getListById(id);
  console.log(`List response: ${listsResponse}`);
  if (!listsResponse.success) {
    if (listsResponse.message === "Unauthorized") {
      redirect("/login");
    }

    return <p className="p-8 text-red-600">{listsResponse.message}</p>;
  }

  const list = listsResponse.data!;

  const itemsResponse = await getListItems(id);

  if (!itemsResponse.success) {
    if (itemsResponse.message === "Unauthorized") {
      redirect("/login");
    }

    return <p className="p-8 text-red-600">{itemsResponse.message}</p>;
  }

  return (
    <ListDetailsClient list={list} initialItems={itemsResponse.data ?? []} />
  );
}
