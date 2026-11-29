/**
 * Where on the site a lead was submitted. Stored on every lead
 * (`leads.form_source`) and shown to the advisor in the CRM.
 */
export const FORM_SOURCES = [
  "forsikringstjek",
  "ring_op_forside",
  "ring_op_privat",
  "ring_op_erhverv",
  "beregner",
] as const;

export type FormSource = (typeof FORM_SOURCES)[number];

/** The forms that send the short "Bliv ringet op" form. */
export const CALLBACK_FORM_SOURCES = [
  "ring_op_forside",
  "ring_op_privat",
  "ring_op_erhverv",
  "beregner",
] as const satisfies readonly FormSource[];

export type CallbackFormSource = (typeof CALLBACK_FORM_SOURCES)[number];

export const formSourceLabels: Record<FormSource, string> = {
  forsikringstjek: "Forsikringstjek (spørgeflow)",
  ring_op_forside: "Forside – Bliv ringet op (segment ikke valgt af kunden)",
  ring_op_privat: "/privat – Få dine privatforsikringer tjekket",
  ring_op_erhverv: "/erhverv – Få en erhvervsgennemgang",
  beregner: "Forside – Beregn din besparelse",
};

export function formSourceLabel(value: string | null | undefined): string | null {
  if (!value) return null;
  return (formSourceLabels as Record<string, string>)[value] ?? value;
}
