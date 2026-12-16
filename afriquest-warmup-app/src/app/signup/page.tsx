"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signUp } from "@/lib/auth/actions";
import PasswordField from "@/components/auth/password-field";

export default function SignupPage() {
  const [state, formAction, pending] = useActionState(signUp, undefined);
  const [email, setEmail] = useState("");

  return (
    <div className="aq-auth">
      <div className="aq-auth-card">
        <div className="aq-brand">
          <div className="aq-brand-icon">✓</div>
          <span className="aq-brand-name">Afriquest-Warmup</span>
        </div>

        <div className="aq-auth-head">
          <h1>Create Account</h1>
          <p>Start organizing your day.</p>
        </div>

        <div className="aq-tabs">
          <Link href="/login" className="aq-tab">
            Login
          </Link>
          <Link href="/signup" className="aq-tab aq-tab-active">
            Sign Up
          </Link>
        </div>

        <form action={formAction} noValidate>
          <div className="aq-field">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <PasswordField
            id="password"
            name="password"
            label="Password (at least 8 characters)"
            autoComplete="new-password"
            placeholder="Choose a password"
          />

          {state?.error && (
            <p role="alert" className="aq-alert">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="aq-btn aq-btn-block"
          >
            {pending ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="aq-auth-foot">
          Already have an account?
          <Link href="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
