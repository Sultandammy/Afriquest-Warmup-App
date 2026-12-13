import { Suspense } from "react";
import { requireUser } from "@/lib/auth/session";
import LogoutButton from "@/components/LogoutButton";

async function UserInfo() {
  const user = await requireUser();
  return <p className="mt-4 text-sm">Signed in as {user.email}</p>;
}

export default function ListsPage() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My lists</h1>
        <LogoutButton />
      </div>
      <Suspense fallback={<p className="mt-4 text-sm">Loading...</p>}>
        <UserInfo />
      </Suspense>
    </main>
  );
}
