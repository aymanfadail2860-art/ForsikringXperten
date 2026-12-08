import type { LeadStatus } from "./types";

/** The sales pipeline, in order. Steps may be skipped. */
export const PIPELINE: { value: LeadStatus; label: string }[] = [
  { value: "new", label: "Ny" },
  { value: "attempted_contact", label: "Kontakt forsøgt" },
  { value: "contacted", label: "Kontakt opnået" },
  { value: "meeting_booked", label: "Møde booket" },
  { value: "meeting_held", label: "Møde afholdt" },
  { value: "proposal", label: "Tilbud sendt" },
  { value: "won", label: "Vundet" },
  { value: "lost", label: "Tabt" },
];

const STATUS_LABELS: Record<string, string> = {
  ...Object.fromEntries(PIPELINE.map((s) => [s.value, s.label])),
  // Values from the old admin; still valid on older rows.
  qualified: "Kvalificeret",
  follow_up: "Følg op",
};

export function statusLabel(s: string | null | undefined): string {
  return (s && STATUS_LABELS[s]) || "Ukendt";
}

export type Tone = "new" | "progress" | "won" | "lost" | "muted";
export function statusTone(s: string): Tone {
  if (s === "new") return "new";
  if (s === "won") return "won";
  if (s === "lost") return "lost";
  return "progress";
}

export const FORM_SOURCES: { value: string; label: string; short: string }[] = [
  { value: "forsikringstjek", label: "Forsikringstjek (spørgeflow)", short: "Forsikringstjek" },
  { value: "ring_op_forside", label: "Forside – Bliv ringet op", short: "Ring op · forside" },
  { value: "ring_op_privat", label: "/privat – Bliv ringet op", short: "Ring op · privat" },
  { value: "ring_op_erhverv", label: "/erhverv – Bliv ringet op", short: "Ring op · erhverv" },
  { value: "beregner", label: "Pristjekket (beregneren)", short: "Pristjek" },
];

export function formSourceLabel(v: string | null | undefined, short = false): string {
  if (!v || v === "__unknown__") return "Ukendt formular";
  const f = FORM_SOURCES.find((s) => s.value === v);
  return f ? (short ? f.short : f.label) : v;
}

export const CHANNELS: { value: string; label: string }[] = [
  { value: "meta", label: "Meta (Facebook/Instagram)" },
  { value: "google", label: "Google" },
  { value: "microsoft", label: "Microsoft/Bing" },
  { value: "other", label: "Anden kampagnekilde" },
  { value: "unknown", label: "Ukendt" },
];

export function channelLabel(v: string | null | undefined): string {
  return CHANNELS.find((c) => c.value === v)?.label ?? "Ukendt";
}

export function campaignLabel(v: string | null | undefined): string {
  return !v || v === "__unknown__" ? "Ukendt kampagne" : v;
}

export const SEGMENTS = [
  { value: "privat", label: "Privat" },
  { value: "erhverv", label: "Erhverv" },
] as const;

export function segmentLabel(v: string | null | undefined): string {
  return v === "erhverv" ? "Erhverv" : v === "privat" ? "Privat" : "Ukendt";
}

export const LOST_REASONS = [
  { value: "pris", label: "Prisen" },
  { value: "valgt_andet_selskab", label: "Valgte et andet selskab eller en anden rådgiver" },
  { value: "blev_hos_nuvaerende", label: "Blev hos sit nuværende selskab" },
  { value: "ingen_kontakt", label: "Kunne ikke få kontakt" },
  { value: "ikke_relevant", label: "Ikke relevant / forkert henvendelse" },
  { value: "andet", label: "Andet" },
];

export function lostReasonLabel(v: string | null | undefined): string {
  return LOST_REASONS.find((r) => r.value === v)?.label ?? "–";
}

export const MEETING_TYPES = [
  { value: "phone", label: "Telefon" },
  { value: "video", label: "Video" },
  { value: "physical", label: "Fysisk møde" },
] as const;

export function meetingTypeLabel(v: string): string {
  return MEETING_TYPES.find((m) => m.value === v)?.label ?? v;
}

export const MEETING_STATUS: Record<string, string> = {
  scheduled: "Planlagt",
  completed: "Afholdt",
  no_show: "Kunden mødte ikke op",
  cancelled: "Aflyst",
};

const EVENT_LABELS: Record<string, string> = {
  lead_created: "Henvendelse modtaget",
  claimed: "Tog leadet",
  assigned: "Tildeling ændret",
  call_no_answer: "Ringede – intet svar",
  call_reached: "Ringede – talte med kunden",
  follow_up_set: "Opfølgning planlagt",
  follow_up_cleared: "Opfølgning afsluttet",
  note_added: "Note",
  meeting_booked: "Møde booket",
  meeting_held: "Møde afholdt",
  meeting_no_show: "Kunden mødte ikke op",
  meeting_cancelled: "Møde aflyst",
  proposal_sent: "Tilbud sendt",
  won: "Vundet",
  lost: "Tabt",
  status_changed: "Status ændret",
  // Old admin events
  contact_reached: "Kontakt opnået",
  contact_attempted: "Kontakt forsøgt",
};

export function eventLabel(t: string): string {
  return EVENT_LABELS[t] ?? t;
}

const GOALS: Record<string, string> = {
  pris: "Lavere pris",
  daekning: "Bedre dækning",
  begge: "Både pris og dækning",
  muligheder: "Vil se mulighederne",
};
export function goalLabel(v: string | null | undefined): string | null {
  return v ? (GOALS[v] ?? v) : null;
}

const CONTACT: Record<string, string> = { ring: "Telefon", book: "Book et møde", email: "E-mail" };
export function contactLabel(v: string | null | undefined): string | null {
  return v ? (CONTACT[v] ?? v) : null;
}

const EMPLOYEES: Record<string, string> = {
  selvstaendig: "Selvstændig",
  "1-5": "1–5 ansatte",
  "6-20": "6–20 ansatte",
  "21-50": "21–50 ansatte",
  "51+": "51+ ansatte",
};
export function employeesLabel(v: string | null | undefined): string | null {
  return v ? (EMPLOYEES[v] ?? v) : null;
}

/** Product ids from the forms → readable names. Unknown ids are shown as-is. */
const PRODUCTS: Record<string, string> = {
  bil: "Bil",
  hus: "Hus",
  indbo: "Indbo",
  ulykke: "Ulykke",
  rejse: "Rejse",
  boern: "Børn",
  ansvar: "Erhvervsansvar",
  arbejdsskade: "Arbejdsskade",
  bygning: "Bygning/løsøre",
  driftstab: "Driftstab",
  flaade: "Biler/flåde",
  cyber: "Cyber",
};
export function productLabel(v: string): string {
  if (PRODUCTS[v]) return PRODUCTS[v]!;
  const s = v.replace(/forsikring$/, "").replace(/[-_]/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function fullName(l: { first_name: string; last_name: string }): string {
  return `${l.first_name} ${l.last_name}`.trim();
}

/** "20 30 40 50" */
export function fmtPhone(p: string): string {
  return /^\d{8}$/.test(p) ? p.replace(/(\d{2})(?=\d)/g, "$1 ").trim() : p;
}
