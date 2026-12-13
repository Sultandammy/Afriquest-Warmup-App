import { requireUser } from "@/lib/auth/session";
import LogoutButton from "@/components/LogoutButton";

export default async function ListsPage() {
  const user = await requireUser();
  return (
    <main className="mx-auto max-w-2xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My lists</h1>
        <LogoutButton />
      </div>
      <p className="mt-4 text-sm">Signed in as {user.email}</p>
    </main>
  );
}
