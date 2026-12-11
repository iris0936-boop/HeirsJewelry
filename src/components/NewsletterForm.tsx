"use client";

import { useActionState } from "react";
import { subscribeNewsletter, type NewsletterState } from "@/app/actions";

const initial: NewsletterState = { ok: false, message: "" };

export function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribeNewsletter, initial);

  if (state.ok) {
    return <p className="mt-2 text-[13px] leading-[1.65] text-ink">{state.message}</p>;
  }

  return (
    <form action={action} className="w-full max-w-[490px]">
      <div className="flex h-[50px] items-center justify-between gap-4 border-b border-[#a79b85]">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          placeholder="Your email address"
          className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 whitespace-pre text-[11px] uppercase tracking-[0.14em] text-ink transition hover:text-gold disabled:opacity-50"
        >
          {pending ? "Sending…" : "Subscribe  ↗"}
        </button>
      </div>
      {state.message && <p className="mt-3 text-left text-xs text-red-700">{state.message}</p>}
    </form>
  );
}
