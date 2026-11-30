"use server";

import { redirect } from "next/navigation";
import { dataMode } from "@/lib/env";
import { clearDemo, startDemo } from "@/lib/demo/session";
import { DEMO_STAFF } from "@/lib/demo/seed";

function demoOnly() {
  if (dataMode() !== "demo") redirect("/login");
}

/** "Åbn demo": become the fictitious advisor (or administrator). */
export async function openDemo(formData: FormData) {
  demoOnly();
  const as = formData.get("as") === "admin" ? DEMO_STAFF.admin : DEMO_STAFF.mette;
  await startDemo(as.id);
  redirect("/");
}

/** Switch role without losing the visitor's changes. */
export async function switchDemoRole(formData: FormData) {
  demoOnly();
  const as = formData.get("as") === "admin" ? DEMO_STAFF.admin : DEMO_STAFF.mette;
  await startDemo(as.id);
  redirect("/");
}

/** Back to the fictitious starting point. */
export async function resetDemo() {
  demoOnly();
  await clearDemo(true);
  redirect("/");
}

export async function leaveDemo() {
  demoOnly();
  await clearDemo();
  redirect("/demo");
}
