"use client";

import { useActionState, useEffect, useRef } from "react";
import { changePassword } from "./actions";

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePassword, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="new-pw">Ny adgangskode</label>
        <input id="new-pw" name="password" type="password" autoComplete="new-password" minLength={10} required className="field" />
        <p className="mt-1 text-sm text-ink-500">Mindst 10 tegn.</p>
      </div>
      <div>
        <label className="label" htmlFor="new-pw2">Gentag adgangskoden</label>
        <input id="new-pw2" name="confirm" type="password" autoComplete="new-password" minLength={10} required className="field" />
      </div>
      {state?.error ? <p role="alert" className="rounded-lg bg-late-bg px-3 py-2 text-sm font-semibold text-late">{state.error}</p> : null}
      {state?.ok ? <p role="status" className="rounded-lg bg-go-50 px-3 py-2 text-sm font-semibold text-ink-800">Adgangskoden er skiftet.</p> : null}
      <button className="btn btn-go" disabled={pending}>{pending ? "Gemmer…" : "Skift adgangskode"}</button>
    </form>
  );
}
