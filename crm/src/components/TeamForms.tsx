"use client";

import { useActionState, useState } from "react";
import { inviteStaff, passwordLink, updateStaff, type ActionResult } from "@/app/(app)/actions";

function LinkBox({ state }: { state: ActionResult | null }) {
  const [copied, setCopied] = useState(false);
  if (!state) return null;
  if (!state.ok) {
    return <p role="alert" className="rounded-lg bg-late-bg px-3 py-2 text-sm font-semibold text-late">{state.error}</p>;
  }
  return (
    <div role="status" className="space-y-2 rounded-lg bg-go-50 p-3 text-sm">
      <p className="font-semibold text-ink-800">{state.message}</p>
      {state.link ? (
        <div className="flex gap-2">
          <input readOnly value={state.link} className="field text-xs" aria-label="Link" onFocus={(e) => e.currentTarget.select()} />
          <button
            type="button"
            className="btn btn-quiet btn-sm"
            onClick={async () => {
              await navigator.clipboard.writeText(state.link!);
              setCopied(true);
            }}
          >
            {copied ? "Kopieret" : "Kopiér"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function InviteForm() {
  const [state, action, pending] = useActionState(inviteStaff, null);
  return (
    <form action={action} className="space-y-3">
      <div>
        <label className="label" htmlFor="inv-name">Navn</label>
        <input id="inv-name" name="fullName" required className="field" autoComplete="off" />
      </div>
      <div>
        <label className="label" htmlFor="inv-email">E-mail</label>
        <input id="inv-email" name="email" type="email" required className="field" autoComplete="off" />
      </div>
      <fieldset>
        <legend className="label">Rolle</legend>
        <div className="flex flex-wrap gap-2">
          <label className="chip relative">
            <input type="radio" name="role" value="advisor" defaultChecked />
            Rådgiver
          </label>
          <label className="chip relative">
            <input type="radio" name="role" value="admin" />
            Administrator
          </label>
        </div>
      </fieldset>
      <LinkBox state={state} />
      <button className="btn btn-go" disabled={pending}>{pending ? "Opretter…" : "Opret invitation"}</button>
    </form>
  );
}

export function StaffControls({ userId, role, active }: { userId: string; role: string; active: boolean }) {
  const [state, action, pending] = useActionState(updateStaff, null);
  return (
    <form action={action} className="flex flex-wrap items-center justify-end gap-2">
      <input type="hidden" name="userId" value={userId} />
      {active ? (
        <>
          <label className="sr-only" htmlFor={`role-${userId}`}>Rolle</label>
          <select id={`role-${userId}`} name="role" defaultValue={role} className="field w-auto min-h-9 py-1 text-sm">
            <option value="advisor">Rådgiver</option>
            <option value="admin">Administrator</option>
          </select>
          <button className="btn btn-quiet btn-sm" disabled={pending}>Gem rolle</button>
          <button name="active" value="false" className="btn btn-danger btn-sm" disabled={pending}>Deaktiver</button>
        </>
      ) : (
        <button name="active" value="true" className="btn btn-quiet btn-sm" disabled={pending}>Genaktiver</button>
      )}
      {state ? (
        <p role={state.ok ? "status" : "alert"} className={`basis-full text-right text-sm font-semibold ${state.ok ? "text-ink-700" : "text-late"}`}>
          {state.ok ? state.message : state.error}
        </p>
      ) : null}
    </form>
  );
}

export function PasswordLinkButton({ email }: { email: string }) {
  const [state, action, pending] = useActionState(passwordLink, null);
  return (
    <form action={action} className="w-full max-w-sm space-y-2 text-right">
      <input type="hidden" name="email" value={email} />
      <button className="text-sm font-semibold text-ink-600 underline-offset-4 hover:underline" disabled={pending}>
        Lav link til ny adgangskode
      </button>
      <div className="text-left"><LinkBox state={state} /></div>
    </form>
  );
}
