"use client";

import { useActionState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { signupAction, type AuthFormState } from "@/lib/actions/auth";

const initialState: AuthFormState = {};

export function SignupForm() {
  const [state, formAction, pending] = useActionState(signupAction, initialState);

  return (
    <form action={formAction} className="auth-form">
      {state.error ? (
        <div className="alert alert-error" role="alert">
          {state.error}
        </div>
      ) : null}
      {state.message ? (
        <div className="alert alert-success" role="status">
          {state.message}
        </div>
      ) : null}
      <div className="field">
        <label htmlFor="signup-name">Full name</label>
        <input id="signup-name" name="full_name" type="text" autoComplete="name" required placeholder="Your name" className="input" />
      </div>
      <div className="field">
        <label htmlFor="signup-email">Email address</label>
        <input id="signup-email" name="email" type="email" autoComplete="email" required placeholder="you@vantora.news" className="input" />
      </div>
      <div className="input-row">
        <div className="field">
          <label htmlFor="signup-password">Password</label>
          <input
            id="signup-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            placeholder="8+ characters"
            className="input"
          />
        </div>
        <div className="field">
          <label htmlFor="signup-confirm">Confirm password</label>
          <input
            id="signup-confirm"
            name="confirm_password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            placeholder="Repeat password"
            className="input"
          />
        </div>
      </div>
      <button type="submit" className="btn btn-primary btn-lg" disabled={pending}>
        {pending ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : null}
        {pending ? "Creating account…" : "Request writer access"}
        {!pending ? <ArrowRight size={15} aria-hidden="true" /> : null}
      </button>
    </form>
  );
}
