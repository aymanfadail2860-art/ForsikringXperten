"use client";

import { useSyncExternalStore } from "react";
import type { Period, Segment } from "@/content/pristjek";

/**
 * One shared state for the pristjek on a page: the calculator at the top and
 * every "fortsæt" button further down read and write the same answers.
 *
 * Kept in sessionStorage (this tab only, gone when it closes) — the same kind
 * of storage as the questionnaire's draft. It holds only what the visitor has
 * typed into the calculator, is never sent anywhere until they ask to be
 * called, and is a function they use, not tracking.
 */

export type Step =
  | "segment"
  | "products"
  | "prices"
  | "result"
  | "contact"
  | "done";

export type PristjekState = {
  segment: Segment | null;
  products: string[];
  lines: Record<string, { raw: string; period: Period }>;
  /** "Jeg kender ikke min pris" */
  unknown: boolean;
  pct: number;
  step: Step;
  /** Which page the answers were started on, so /privat does not resume an erhverv check. */
  touched: boolean;
};

const KEY = "fx_pristjek";

export const initialState: PristjekState = {
  segment: null,
  products: [],
  lines: {},
  unknown: false,
  pct: 10,
  step: "segment",
  touched: false,
};

let state: PristjekState = initialState;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (raw)
      state = {
        ...initialState,
        ...(JSON.parse(raw) as Partial<PristjekState>),
      };
  } catch {
    /* storage blocked: start fresh, the calculator still works in memory */
  }
}

function save() {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage blocked: keep going in memory */
  }
}

export function setPristjek(
  update:
    | Partial<PristjekState>
    | ((s: PristjekState) => Partial<PristjekState>),
  { byVisitor = true }: { byVisitor?: boolean } = {},
) {
  load();
  const patch = typeof update === "function" ? update(state) : update;
  // Only the visitor's own actions count as "started"; lining the answers up
  // with the page on load does not turn "Tjek din årspris" into "Fortsæt".
  state = {
    ...state,
    ...patch,
    touched: byVisitor
      ? true
      : state.touched &&
        !("segment" in patch && patch.segment !== state.segment),
  };
  save();
  for (const l of listeners) l();
}

export function getPristjek(): PristjekState {
  load();
  return state;
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      loaded = false;
      load();
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function usePristjek(): PristjekState {
  return useSyncExternalStore(subscribe, getPristjek, () => initialState);
}

/** Start over (after a sent enquiry, or "Start forfra"). */
export function resetPristjek(keep: Partial<PristjekState> = {}) {
  state = { ...initialState, ...keep };
  save();
  for (const l of listeners) l();
}

/** Test hook. */
export function __resetPristjekModule() {
  state = initialState;
  loaded = false;
}
