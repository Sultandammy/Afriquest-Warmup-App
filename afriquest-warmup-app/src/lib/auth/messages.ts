import type { AuthError } from "@supabase/supabase-js";

export const ALREADY_REGISTERED = "This email is already registered. Try logging in.";

export function friendlyAuthError(error: Pick<AuthError, "message"> & { code?: string }) {
  const code = error.code ?? "";
  const msg = error.message.toLowerCase();

  if (code === "invalid_credentials" || msg.includes("invalid login")) {
    return "Wrong email or password.";
  }
  if (code === "user_already_exists" || msg.includes("already registered")) {
    return ALREADY_REGISTERED;
  }
  if (code === "weak_password" || msg.includes("password should")) {
    return "Password is too weak. Use at least 8 characters.";
  }
  if (code === "email_not_confirmed") {
    return "Please confirm your email first, then log in.";
  }
  if (code === "validation_failed" || msg.includes("invalid email")) {
    return "Please enter a valid email address.";
  }
  if (code.includes("rate_limit") || msg.includes("rate limit")) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (msg.includes("fetch") || msg.includes("network")) {
    return "Network problem. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}
