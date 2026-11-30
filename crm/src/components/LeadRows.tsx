import Link from "next/link";
import type { LeadCard, QueueItem } from "@/lib/types";
import { fmtPhone, formSourceLabel, fullName, productLabel, channelLabel } from "@/lib/labels";
import { dkDateString, fmtAgo, fmtOverdue, fmtTime, fmtWhen, TZ } from "@/lib/time";

const shortDay = new Intl.DateTimeFormat("da-DK", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" });
import { DemoTag, SegmentTag, StatusBadge } from "./ui";
import { ClaimButton } from "./ClaimButton";

/**
 * A row on the call sheet: the time comes first, large, because the time is
 * what the advisor works by. Overdue is red, today is amber.
 */
export function CallRow({
  lead,
  now,
  tone,
  showOwner,
}: {
  lead: LeadCard;
  now: Date;
  tone: "late" | "today";
  showOwner?: boolean;
}) {
  const at = lead.next_follow_up_at!;
  return (
    <li className="grid grid-cols-[4.25rem_1fr_auto] items-start gap-3 px-4 py-3.5 sm:grid-cols-[5.5rem_1fr_auto]">
      <div className={`tnum leading-tight ${tone === "late" ? "text-late" : "text-today"}`}>
        <span className="block text-xl font-bold">{fmtTime(at)}</span>
        <span className="block text-xs font-semibold">
          {tone === "late" ? fmtOverdue(at, now) : "i dag"}
        </span>
        {tone === "late" && dkDateString(new Date(at)) !== dkDateString(now) ? (
          <span className="block text-xs text-ink-500">{shortDay.format(new Date(at))}</span>
        ) : null}
      </div>
      <div className="min-w-0">
        <Link href={`/leads/${lead.id}`} className="font-semibold text-ink-900 underline-offset-4 hover:underline">
          {fullName(lead)}
        </Link>
        {lead.company_name ? <span className="text-ink-600"> · {lead.company_name}</span> : null}
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <SegmentTag segment={lead.lead_type} />
          <StatusBadge status={lead.status} />
          {lead.is_demo ? <DemoTag /> : null}
          {showOwner && lead.owner_name ? <span className="text-xs text-ink-500">{lead.owner_name}</span> : null}
        </div>
        {lead.next_action ? <p className="mt-1.5 text-[0.9375rem] text-ink-800">{lead.next_action}</p> : null}
      </div>
      <a
        href={`tel:+45${lead.phone}`}
        className="btn btn-quiet btn-sm tnum max-sm:size-11 max-sm:p-0"
        aria-label={`Ring til ${fullName(lead)} på ${fmtPhone(lead.phone)}`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
        <span className="hidden sm:inline">{fmtPhone(lead.phone)}</span>
      </a>
    </li>
  );
}

/** A lead in the shared queue: only what is needed to decide to take it. */
export function QueueRow({ item, now }: { item: QueueItem; now: Date }) {
  return (
    <li className="flex items-start justify-between gap-3 px-4 py-3.5">
      <div className="min-w-0">
        <p className="font-semibold">
          {item.first_name}
          {item.company_name ? <span className="font-normal text-ink-600"> · {item.company_name}</span> : null}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-ink-600">
          <SegmentTag segment={item.lead_type} />
          {item.is_demo ? <DemoTag /> : null}
          <span>{formSourceLabel(item.form_source, true)}</span>
          <span aria-hidden="true">·</span>
          <span>{fmtAgo(item.created_at, now)}</span>
        </div>
        <p className="mt-1 text-sm text-ink-500">
          {item.selected_products.length ? item.selected_products.map(productLabel).join(", ") + " · " : ""}
          {item.channel === "unknown" ? "Kilde ukendt" : channelLabel(item.channel)}
          {item.utm_campaign ? ` · ${item.utm_campaign}` : ""}
        </p>
      </div>
      <ClaimButton leadId={item.id} />
    </li>
  );
}

/** Compact row for lists without time pressure. */
export function PlainRow({ lead, now, showOwner }: { lead: LeadCard; now: Date; showOwner?: boolean }) {
  return (
    <li className="flex items-center justify-between gap-3 px-4 py-3">
      <div className="min-w-0">
        <Link href={`/leads/${lead.id}`} className="font-semibold underline-offset-4 hover:underline">
          {fullName(lead)}
        </Link>
        {lead.company_name ? <span className="text-ink-600"> · {lead.company_name}</span> : null}
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-ink-500">
          <StatusBadge status={lead.status} />
          {lead.is_demo ? <DemoTag /> : null}
          <span>modtaget {fmtAgo(lead.created_at, now)}</span>
          {showOwner && lead.owner_name ? <span>· {lead.owner_name}</span> : null}
          {lead.next_follow_up_at ? <span>· følg op {fmtWhen(lead.next_follow_up_at, now)}</span> : null}
        </div>
      </div>
      <Link href={`/leads/${lead.id}`} className="btn btn-quiet btn-sm">
        Åbn
      </Link>
    </li>
  );
}
