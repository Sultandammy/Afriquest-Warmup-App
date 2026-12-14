import { createClient } from "@/lib/supabase/server";
import { logOut } from "@/lib/auth/actions";

export default async function UserHeader() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const userName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email ||
    "User";

  return (
    <header className="flex items-center justify-between border-b border-zinc-800 bg-black px-6 py-4">
      <div>
        <h2 className="text-lg font-semibold text-white">
          Welcome, {userName}
        </h2>
        <p className="text-sm text-zinc-400">Manage your tasks and lists</p>
      </div>

      <form action={logOut}>
        <button
          type="submit"
          className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800"
        >
          Logout
        </button>
      </form>
    </header>
  );
}
