"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { claimLead } from "@/app/(app)/actions";

/**
 * Takes an unassigned lead. If a colleague was faster, the database says so
 * (only one claim can win) and the button shows who has it.
 */
export function ClaimButton({ leadId, label = "Tag lead", open = true }: { leadId: string; label?: string; open?: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [taken, setTaken] = useState(false);

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        className="btn btn-go btn-sm"
        disabled={pending || taken}
        onClick={() =>
          start(async () => {
            setError(null);
            const r = await claimLead(leadId);
            if (r.ok) {
              if (open) router.push(`/leads/${leadId}`);
              else router.refresh();
            } else {
              // Keep the row and the message; the page's own refresh removes
              // the row once the colleague's claim shows up.
              setError(r.error ?? "Det lykkedes ikke.");
              setTaken(true);
            }
          })
        }
      >
        {pending ? "Tager…" : taken ? "Taget" : label}
      </button>
      {error ? (
        <p role="alert" className="max-w-[16rem] text-right text-sm font-medium text-late">
          {error}
        </p>
      ) : null}
    </div>
  );
}
