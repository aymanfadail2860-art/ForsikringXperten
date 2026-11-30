import Link from "next/link";
import { statusLabel, statusTone, segmentLabel } from "@/lib/labels";

export function StatusBadge({ status }: { status: string }) {
  const tone = statusTone(status);
  const cls =
    tone === "new"
      ? "bg-navy text-white"
      : tone === "won"
        ? "bg-go text-navy"
        : tone === "lost"
          ? "bg-ink-100 text-ink-600 line-through decoration-ink-400"
          : "bg-ink-50 text-ink-800 ring-1 ring-inset ring-line-strong";
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold ${cls}`}>
      {statusLabel(status)}
    </span>
  );
}

export function SegmentTag({ segment }: { segment: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-xs font-semibold ${
        segment === "erhverv" ? "bg-navy-3 text-white" : "bg-ink-100 text-ink-700"
      }`}
    >
      {segmentLabel(segment)}
    </span>
  );
}

export function DemoTag() {
  return (
    <span
      title="Fiktiv person til test og demo. Tælles ikke med i rapporterne."
      className="inline-flex items-center rounded-md border border-dashed border-ink-400 px-1.5 py-0.5 text-[0.6875rem] font-bold text-ink-500"
    >
      DEMO
    </span>
  );
}

export function PageHeader({
  title,
  sub,
  actions,
}: {
  title: string;
  sub?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight lg:text-[1.75rem]">{title}</h1>
        {sub ? <p className="mt-1 text-ink-600">{sub}</p> : null}
      </div>
      {actions}
    </div>
  );
}

export function Empty({ children, action }: { children: React.ReactNode; action?: { href: string; label: string } }) {
  return (
    <div className="px-4 py-6 text-center text-ink-500">
      <p>{children}</p>
      {action ? (
        <Link href={action.href} className="mt-2 inline-block font-semibold text-navy underline underline-offset-4">
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "error"; children: React.ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-lg px-3 py-2 text-sm font-medium ${
        tone === "error" ? "bg-late-bg text-late" : "bg-go-50 text-ink-800"
      }`}
    >
      {children}
    </p>
  );
}
