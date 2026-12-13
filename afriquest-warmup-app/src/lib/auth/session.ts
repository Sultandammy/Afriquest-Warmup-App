import { redirect } from "next/navigation";
import { connection, NextResponse } from "next/server";
import { createSupabaseServer } from "./supabase-server";

/** Returns the logged-in user, or null. Uses getUser() (verified with Supabase), not getSession(). */
export async function getCurrentUser() {
  await connection(); // request-time only, never prerendered
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

/** For PAGES / server components: redirects to /login if signed out. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/**
 * For API ROUTES. Usage:
 *   const auth = await requireUserApi();
 *   if (!auth.ok) return auth.response;
 *   const { supabase, user } = auth;   // always filter queries by user.id
 */
export async function requireUserApi() {
  await connection();
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Not signed in" }, { status: 401 }),
    };
  }
  return { ok: true as const, supabase, user: data.user };
}
