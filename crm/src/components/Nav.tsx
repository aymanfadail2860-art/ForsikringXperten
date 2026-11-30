"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string; short: string; icon: React.ReactNode; admin?: boolean };

const icon = (d: string) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ITEMS: Item[] = [
  { href: "/", label: "Min arbejdsdag", short: "Min dag", icon: icon("M4 6h16M4 12h10M4 18h7M18 15v6M15 18h6") },
  { href: "/leads", label: "Leads", short: "Leads", icon: icon("M4 5h16M4 10h16M4 15h10M4 20h7") },
  { href: "/koe", label: "Fælles kø", short: "Kø", icon: icon("M12 3v12m0 0-4-4m4 4 4-4M5 21h14") },
  { href: "/rapport", label: "Rapport", short: "Rapport", icon: icon("M5 20V10M12 20V4M19 20v-7"), admin: true },
  { href: "/team", label: "Team", short: "Team", icon: icon("M16 19a4 4 0 0 0-8 0M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M20 18a3 3 0 0 0-3-3M4 18a3 3 0 0 1 3-3"), admin: true },
];

function isActive(path: string, href: string) {
  return href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);
}

export function Nav({ isAdmin }: { isAdmin: boolean }) {
  const path = usePathname();
  return (
    <nav aria-label="CRM" className="space-y-1">
      {ITEMS.filter((i) => !i.admin || isAdmin).map((item) => {
        const active = isActive(path, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.9375rem] font-semibold transition-colors ${
              active ? "bg-white text-navy" : "text-ink-200 hover:bg-white/10 hover:text-white"
            }`}
          >
            {item.icon}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileTabs({ isAdmin }: { isAdmin: boolean }) {
  const path = usePathname();
  const items = ITEMS.filter((i) => !i.admin || isAdmin);
  return (
    <nav
      aria-label="CRM"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((item) => {
          const active = isActive(path, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${
                  active ? "text-navy" : "text-ink-500"
                }`}
              >
                <span className={active ? "rounded-full bg-go-100 px-3 py-0.5" : "px-3 py-0.5"}>{item.icon}</span>
                {item.short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
