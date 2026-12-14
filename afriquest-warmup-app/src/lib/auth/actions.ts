"use server";

import { redirect } from "next/navigation";
import { createSupabaseServer } from "./supabase-server";
import { friendlyAuthError, ALREADY_REGISTERED } from "./messages";

export type FormState = { error?: string } | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readCredentials(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  return { email, password };
}

export async function signUp(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { email, password } = readCredentials(formData);

  if (!email || !password) return { error: "Please fill in all fields." };
  if (!EMAIL_RE.test(email))
    return { error: "Please enter a valid email address." };
  if (password.length < 8)
    return { error: "Password must be at least 8 characters." };

  const supabase = await createSupabaseServer();
  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) return { error: friendlyAuthError(error) };

  // When email confirmation is ON, Supabase hides duplicates by returning a user with no identities.
  if (data.user && data.user.identities?.length === 0) {
    return { error: ALREADY_REGISTERED };
  }
  if (!data.session) {
    return {
      error: "Account created. Check your email to confirm it, then log in.",
    };
  }

  redirect("/dashboard");
}

export async function logIn(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { email, password } = readCredentials(formData);

  if (!email || !password) return { error: "Please fill in all fields." };

  const supabase = await createSupabaseServer();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { error: friendlyAuthError(error) };

  redirect("/dashboard");
}

export async function logOut() {
  const supabase = await createSupabaseServer();
  await supabase.auth.signOut();
  redirect("/login");
}
