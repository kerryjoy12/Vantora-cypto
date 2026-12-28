"use client";

import { useActionState } from "react";
import { LoaderCircle, Mail } from "lucide-react";
import { subscribeAction, type NewsletterState } from "@/lib/actions/public";

const initialState: NewsletterState = { status: "idle" };

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [state, formAction, pending] = useActionState(subscribeAction, initialState);

  return (
    <div className={compact ? "newsletter-form-wrap compact" : "newsletter-form-wrap"}>
      <form action={formAction} className="newsletter-form" noValidate>
        <label htmlFor={compact ? "newsletter-email-compact" : "newsletter-email"} className="sr-only">
          Email address
        </label>
        <input
          id={compact ? "newsletter-email-compact" : "newsletter-email"}
          name="email"
          type="email"
          required
          placeholder="you@example.com"
          autoComplete="email"
          aria-describedby={compact ? "newsletter-feedback-compact" : "newsletter-feedback"}
        />
        <div className="honeypot" aria-hidden="true">
          <label htmlFor={compact ? "newsletter-website-compact" : "newsletter-website"}>Website</label>
          <input id={compact ? "newsletter-website-compact" : "newsletter-website"} name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <button type="submit" className="btn btn-primary btn-lg" disabled={pending}>
          {pending ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <Mail size={16} aria-hidden="true" />}
          {pending ? "Subscribing…" : "Subscribe"}
        </button>
      </form>
      <p
        id={compact ? "newsletter-feedback-compact" : "newsletter-feedback"}
        className={`newsletter-feedback${state.status === "idle" ? "" : ` ${state.status}`}`}
        role={state.status === "error" ? "alert" : "status"}
        aria-live="polite"
      >
        {state.message ?? ""}
      </p>
    </div>
  );
}
