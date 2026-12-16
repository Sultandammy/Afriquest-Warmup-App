import Link from "next/link";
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
    <header className="aq-header">
      <div className="aq-header-inner">
        <Link href="/dashboard" className="aq-header-brand">
          <span className="aq-logo">✓</span>
          <span className="aq-welcome">
            <strong>Welcome, {userName}</strong>
            <span>Manage your tasks and lists</span>
          </span>
        </Link>

        <form action={logOut}>
          <button type="submit" className="aq-logout">
            Logout
          </button>
        </form>
      </div>
    </header>
  );
}
