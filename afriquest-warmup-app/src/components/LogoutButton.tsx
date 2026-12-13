import { logOut } from "@/lib/auth/actions";

export default function LogoutButton() {
  return (
    <form action={logOut}>
      <button
        type="submit"
        className="rounded border px-3 py-1 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
      >
        Log out
      </button>
    </form>
  );
}
