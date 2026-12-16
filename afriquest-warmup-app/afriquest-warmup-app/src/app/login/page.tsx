"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { logIn } from "@/lib/auth/actions";
import PasswordField from "@/components/auth/password-field";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(logIn, undefined);
  const [email, setEmail] = useState("");

  return (
    <div className="aq-auth">
      <div className="aq-auth-card">
        <div className="aq-brand">
          <div className="aq-brand-icon">✓</div>
          <span className="aq-brand-name">Afriquest-Warmup</span>
        </div>

        <div className="aq-auth-head">
          <h1>Welcome Back!</h1>
          <p>Your productivity journey continues here.</p>
        </div>

        <div className="aq-tabs">
          <Link href="/login" className="aq-tab aq-tab-active">
            Login
          </Link>
          <Link href="/signup" className="aq-tab">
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
            label="Password"
            autoComplete="current-password"
            placeholder="Enter your password"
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
            {pending ? "Logging in..." : "Login to Account"}
          </button>
        </form>

        <p className="aq-auth-foot">
          Don&apos;t have an account?
          <Link href="/signup">Sign Up</Link>
        </p>
      </div>
    </div>
  );
}
