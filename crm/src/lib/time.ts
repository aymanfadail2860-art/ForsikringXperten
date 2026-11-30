/**
 * Danish time, everywhere.
 *
 * The server may run in UTC (Vercel does); people think in Copenhagen time,
 * including across the switch between summer and winter time. Every date
 * shown is formatted in Europe/Copenhagen, and every date typed in ("fredag
 * kl. 10") is read as Copenhagen wall-clock time and stored as UTC.
 */

export const TZ = "Europe/Copenhagen";

type Parts = { year: number; month: number; day: number; hour: number; minute: number; weekday: number };

const partsFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  weekday: "short",
  hourCycle: "h23",
});

const WEEKDAYS: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };

/** Wall-clock parts of an instant in Copenhagen. */
export function dkParts(date: Date): Parts & { second: number } {
  const p: Record<string, string> = {};
  for (const part of partsFmt.formatToParts(date)) p[part.type] = part.value;
  return {
    year: Number(p.year),
    month: Number(p.month),
    day: Number(p.day),
    hour: Number(p.hour),
    minute: Number(p.minute),
    second: Number(p.second),
    weekday: WEEKDAYS[p.weekday!] ?? 0,
  };
}

/** Minutes Copenhagen is ahead of UTC at this instant (60 or 120). */
function offsetMinutes(date: Date): number {
  const p = dkParts(date);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return Math.round((asUtc - Math.floor(date.getTime() / 1000) * 1000) / 60000);
}

/**
 * "2026-12-04" + "10:00" in Copenhagen → the UTC instant.
 * Returns null for malformed input.
 */
export function dkToUtc(date: string, time: string): Date | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const t = /^(\d{1,2})[:.](\d{2})$/.exec(time);
  if (!d || !t) return null;
  const [y, m, day] = [Number(d[1]), Number(d[2]), Number(d[3])];
  const [h, min] = [Number(t[1]), Number(t[2])];
  if (m < 1 || m > 12 || day < 1 || day > 31 || h > 23 || min > 59) return null;
  const guess = Date.UTC(y, m - 1, day, h, min);
  let ts = guess - offsetMinutes(new Date(guess)) * 60000;
  // Near a DST switch the first guess can use the wrong offset; correct once.
  const second = guess - offsetMinutes(new Date(ts)) * 60000;
  if (second !== ts) ts = second;
  const result = new Date(ts);
  const back = dkParts(result);
  // A wall-clock time that does not exist (spring forward) is rejected.
  if (back.day !== day || back.hour !== h || back.minute !== min) return null;
  return result;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** The Copenhagen calendar date of an instant, as YYYY-MM-DD. */
export function dkDateString(date: Date): string {
  const p = dkParts(date);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

/** Adds whole calendar days to a YYYY-MM-DD date. */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  const t = new Date(Date.UTC(y, m - 1, d + days));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

const SHORT_DAY = ["", "man", "tir", "ons", "tor", "fre", "lør", "søn"];
const LONG_DAY = ["", "mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"];

export type DayChoice = { value: string; label: string; sub: string };

/**
 * The day buttons for "next follow-up": today, tomorrow, then the next
 * working days by name, so "ring fredag" is one tap.
 */
export function quickDays(now: Date, count = 7): DayChoice[] {
  const today = dkDateString(now);
  const out: DayChoice[] = [];
  for (let i = 0; out.length < count && i < 14; i++) {
    const date = addDays(today, i);
    const [y, m, d] = date.split("-").map(Number) as [number, number, number];
    const weekday = ((new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7) + 1;
    if (i > 1 && weekday > 5) continue; // weekends only as "i dag"/"i morgen"
    const label = i === 0 ? "I dag" : i === 1 ? "I morgen" : capitalise(LONG_DAY[weekday]!);
    out.push({ value: date, label, sub: `${SHORT_DAY[weekday]}. ${d}/${m}` });
  }
  return out;
}

export const QUICK_TIMES = ["09:00", "10:00", "12:00", "14:00", "16:00"];

function capitalise(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const dateFmt = new Intl.DateTimeFormat("da-DK", { timeZone: TZ, day: "numeric", month: "short", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("da-DK", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });

/** "fre. 4. dec. kl. 10.00" */
export function fmtDateTime(iso: string | null | undefined): string {
  if (!iso) return "–";
  const d = new Date(iso);
  return `${dayFmt.format(d)} kl. ${timeFmt.format(d)}`;
}

const dayFmt = new Intl.DateTimeFormat("da-DK", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" });

export function fmtDate(iso: string | null | undefined): string {
  return iso ? dateFmt.format(new Date(iso)) : "–";
}

export function fmtTime(iso: string | null | undefined): string {
  return iso ? timeFmt.format(new Date(iso)) : "–";
}

/** "i dag kl. 10.00", "i morgen kl. 9.00", "fre. 4. dec. kl. 10.00" */
export function fmtWhen(iso: string | null | undefined, now: Date): string {
  if (!iso) return "–";
  const d = new Date(iso);
  const day = dkDateString(d);
  const today = dkDateString(now);
  const t = fmtTime(iso);
  if (day === today) return `i dag kl. ${t}`;
  if (day === addDays(today, 1)) return `i morgen kl. ${t}`;
  if (day === addDays(today, -1)) return `i går kl. ${t}`;
  return fmtDateTime(iso);
}

/** "for 3 t. siden", "for 2 dage siden" */
export function fmtAgo(iso: string, now: Date): string {
  const min = Math.round((now.getTime() - new Date(iso).getTime()) / 60000);
  if (min < 1) return "lige nu";
  if (min < 60) return `for ${min} min. siden`;
  const h = Math.round(min / 60);
  if (h < 24) return `for ${h} t. siden`;
  const days = Math.round(h / 24);
  return days === 1 ? "i går" : `for ${days} dage siden`;
}

/** Overdue time, e.g. "2 t. over tiden". */
export function fmtOverdue(iso: string, now: Date): string {
  const min = Math.round((now.getTime() - new Date(iso).getTime()) / 60000);
  if (min < 60) return `${Math.max(min, 1)} min. over tiden`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} t. over tiden`;
  const days = Math.round(h / 24);
  return `${days} ${days === 1 ? "dag" : "dage"} over tiden`;
}

/** Minutes as "45 min." / "3 t. 10 min." / "2,5 dage". */
export function fmtDuration(minutes: number | null | undefined): string {
  if (minutes === null || minutes === undefined || Number.isNaN(minutes)) return "–";
  if (minutes < 60) return `${Math.round(minutes)} min.`;
  if (minutes < 60 * 24) {
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    return m ? `${h} t. ${m} min.` : `${h} t.`;
  }
  return `${(minutes / 60 / 24).toLocaleString("da-DK", { maximumFractionDigits: 1 })} dage`;
}

const dkk = new Intl.NumberFormat("da-DK", { style: "currency", currency: "DKK", maximumFractionDigits: 2 });
const dkkRound = new Intl.NumberFormat("da-DK", { style: "currency", currency: "DKK", maximumFractionDigits: 0 });

export function fmtDkk(value: number | string | null | undefined, round = false): string {
  if (value === null || value === undefined || value === "") return "–";
  const n = typeof value === "string" ? Number(value) : value;
  return (round ? dkkRound : dkk).format(n);
}

/** "18.500,50" / "18500" / "18 500 kr." → 18500.5. Empty → null. */
export function parseDkk(input: string): number | null | "invalid" {
  const s = input.replace(/kr\.?/i, "").replace(/\s/g, "").trim();
  if (!s) return null;
  if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$|^\d+(\.\d{1,2})?$/.test(s)) return "invalid";
  const normalised = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : /^\d{1,3}(\.\d{3})+$/.test(s) ? s.replace(/\./g, "") : s;
  const n = Number(normalised);
  return Number.isFinite(n) && n >= 0 ? n : "invalid";
}
