"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { profile } from "../desk/content";

// Keep in step with CONTACT_ENABLED in wrangler.jsonc. While email sending isn't
// set up, both views show the email link instead of a form that can't deliver.
export const CONTACT_FORM_ENABLED = false;

const inputClass = "mt-2 min-h-12 w-full rounded-lg border border-white/20 bg-white/5 px-3 py-3 text-base text-white placeholder:text-white/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300";

export function ContactForm() {
  const id = useId();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");
  const inFlight = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    inFlight.current = true;
    setStatus("sending");
    setMessage("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) {
        throw new Error(response.status === 429
          ? "Please wait a minute before trying again, or email me directly."
          : "Your message couldn't be sent. Please try again or email me directly below.");
      }
      setStatus("sent");
      setMessage("Your message is on its way. Thanks for saying hello!");
      form.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error && error.name === "Error" ? error.message : "Couldn't reach the contact service. Please try again or email me directly below.");
    } finally {
      inFlight.current = false;
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4" aria-label="Send Peli Rax a message" aria-busy={status === "sending"}>
      <label className="block text-sm text-white/75" htmlFor={`${id}-email`}>Your email
        <input id={`${id}-email`} name="email" type="email" required maxLength={254} disabled={status === "sending"} autoComplete="email" placeholder="you@example.com" className={inputClass} />
      </label>
      <label className="block text-sm text-white/75" htmlFor={`${id}-message`}>Your message
        <textarea id={`${id}-message`} name="message" required minLength={10} maxLength={5000} rows={5} disabled={status === "sending"} placeholder="So, the duck and I were wondering…" className={`${inputClass} resize-y`} />
      </label>
      <div className="hidden" aria-hidden="true"><label htmlFor={`${id}-website`}>Leave this blank</label><input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" /></div>
      <button type="submit" disabled={status === "sending"} className="min-h-12 rounded-lg bg-[#c5a9fa] px-5 py-3 text-sm font-semibold text-[#211431] transition-colors hover:bg-[#ddc9ff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-300 disabled:cursor-wait disabled:opacity-60">
        {status === "sending" ? "Sending…" : "Tell the duck"}
      </button>
      <p role="status" aria-live="polite" className={`text-sm leading-relaxed ${status === "error" ? "text-rose-200" : "text-violet-200"}`}>{message}</p>
      <p className="text-xs leading-relaxed text-white/60">Or email <a className="inline-flex min-h-11 items-center text-violet-200 underline underline-offset-4" href={`mailto:${profile.email}`}>{profile.email}</a> directly.</p>
      <noscript><p className="text-sm text-white/70">The form needs JavaScript. Please use the email link instead.</p></noscript>
    </form>
  );
}
