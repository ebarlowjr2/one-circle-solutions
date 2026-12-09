"use client";

import { useState, type FormEvent } from "react";
import { SpamGuardFields } from "@/components/spam-guard";

const inputStyles =
  "w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none";

const stages = [
  "Pre-seed",
  "Seed",
  "Series A",
  "Bootstrapped",
  "Other / not sure",
];
const teamSizes = ["1–5", "6–15", "16–25", "26–50", "50+"];

// Note: the real company-website field is named "companyWebsite" so it does
// not collide with the "website" honeypot in <SpamGuardFields />.
export function StartupApplyForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch("/api/startup-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="py-10 text-center">
        <p className="text-lg font-semibold text-slate-900">
          Application received.
        </p>
        <p className="mt-2 text-sm text-slate-600">
          Thanks — we review every application and will get back to you within
          one business day with next steps or the plan that fits.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <SpamGuardFields />
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700">
            Your name
          </label>
          <input id="name" name="name" required autoComplete="name" className={inputStyles} />
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
            Work email
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" className={inputStyles} />
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="company" className="mb-1.5 block text-sm font-medium text-slate-700">
            Company
          </label>
          <input id="company" name="company" required autoComplete="organization" className={inputStyles} />
        </div>
        <div>
          <label htmlFor="companyWebsite" className="mb-1.5 block text-sm font-medium text-slate-700">
            Company website
          </label>
          <input id="companyWebsite" name="companyWebsite" type="url" inputMode="url" placeholder="https://" className={inputStyles} />
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="stage" className="mb-1.5 block text-sm font-medium text-slate-700">
            Stage
          </label>
          <select id="stage" name="stage" className={inputStyles} defaultValue="Pre-seed">
            {stages.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="teamSize" className="mb-1.5 block text-sm font-medium text-slate-700">
            Team size
          </label>
          <select id="teamSize" name="teamSize" className={inputStyles} defaultValue="1–5">
            {teamSizes.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="endpoints" className="mb-1.5 block text-sm font-medium text-slate-700">
            Endpoints
          </label>
          <input
            id="endpoints"
            name="endpoints"
            type="number"
            min="1"
            inputMode="numeric"
            placeholder="e.g. 5"
            className={inputStyles}
          />
        </div>
      </div>
      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-slate-700">
          What are you protecting, and what&apos;s prompting the search?{" "}
          <span className="text-slate-500">(optional)</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={3}
          placeholder="A customer security review, investor diligence, a recent scare, or just getting ahead of it…"
          className={inputStyles}
        />
      </div>
      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full rounded-md bg-brand-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-brand-400 disabled:opacity-60"
      >
        {status === "sending" ? "Submitting…" : "Submit application"}
      </button>
      {status === "error" ? (
        <p className="text-sm text-red-600">
          Something went wrong. Please try again or email us directly.
        </p>
      ) : null}
      <p className="text-xs leading-relaxed text-slate-500">
        We use what you share here only to review your application and follow
        up. No lists, no sequences.
      </p>
    </form>
  );
}
