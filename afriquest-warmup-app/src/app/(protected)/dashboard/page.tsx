import { redirect } from "next/navigation";
import { getUserLists } from "@/app/api/actions/list.action";
import DashboardClient from "@/components/dashboard/dashboard-client";

export default async function DashboardPage() {
  const response = await getUserLists();

  if (!response.success) {
    if (response.message === "Unauthorized") {
      redirect("/login");
    }

    return (
      <main className="min-h-screen p-8">
        <p className="text-red-600">{response.message}</p>
      </main>
    );
  }

  return <DashboardClient lists={response.data ?? []} />;
}
