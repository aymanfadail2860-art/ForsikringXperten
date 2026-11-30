"use client";

import { useActionState, useState } from "react";
import { requestReset, signIn } from "./actions";

export function LoginForm({ next, notice }: { next: string; notice: string | null }) {
  const [state, action, pending] = useActionState(signIn, null);
  const [resetState, resetAction, resetPending] = useActionState(requestReset, null);
  const [mode, setMode] = useState<"login" | "reset">("login");

  if (mode === "reset") {
    return (
      <form action={resetAction} className="space-y-4">
        <p className="text-sm text-ink-600">Skriv din e-mail, så sender vi et link, hvor du vælger en ny adgangskode.</p>
        <div>
          <label className="label" htmlFor="reset-email">E-mail</label>
          <input id="reset-email" name="email" type="email" autoComplete="email" required className="field" />
        </div>
        {resetState?.error ? <p role="alert" className="text-sm font-medium text-late">{resetState.error}</p> : null}
        {resetState?.message ? <p role="status" className="text-sm text-ink-700">{resetState.message}</p> : null}
        <button className="btn btn-navy w-full" disabled={resetPending}>
          {resetPending ? "Sender…" : "Send link"}
        </button>
        <button type="button" onClick={() => setMode("login")} className="w-full text-sm font-semibold text-ink-600 underline-offset-4 hover:underline">
          Tilbage til login
        </button>
      </form>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      {notice ? <p role="alert" className="rounded-lg bg-late-bg px-3 py-2 text-sm font-medium text-late">{notice}</p> : null}
      <div>
        <label className="label" htmlFor="email">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="field" />
      </div>
      <div>
        <label className="label" htmlFor="password">Adgangskode</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
      </div>
      {state?.error ? <p role="alert" className="text-sm font-medium text-late">{state.error}</p> : null}
      <button className="btn btn-go w-full" disabled={pending}>
        {pending ? "Logger ind…" : "Log ind"}
      </button>
      <button type="button" onClick={() => setMode("reset")} className="w-full text-sm font-semibold text-ink-600 underline-offset-4 hover:underline">
        Glemt adgangskode?
      </button>
    </form>
  );
}
