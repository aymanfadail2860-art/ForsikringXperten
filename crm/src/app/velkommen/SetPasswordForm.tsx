"use client";

import { useActionState } from "react";
import { setPassword } from "./actions";

export function SetPasswordForm() {
  const [state, action, pending] = useActionState(setPassword, null);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="pw">Ny adgangskode</label>
        <input id="pw" name="password" type="password" autoComplete="new-password" minLength={10} required className="field" />
        <p className="mt-1 text-sm text-ink-500">Mindst 10 tegn.</p>
      </div>
      <div>
        <label className="label" htmlFor="pw2">Gentag adgangskoden</label>
        <input id="pw2" name="confirm" type="password" autoComplete="new-password" minLength={10} required className="field" />
      </div>
      {state?.error ? <p role="alert" className="text-sm font-medium text-late">{state.error}</p> : null}
      <button className="btn btn-go w-full" disabled={pending}>{pending ? "Gemmer…" : "Gem og gå til min arbejdsdag"}</button>
    </form>
  );
}
