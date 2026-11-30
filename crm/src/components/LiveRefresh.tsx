"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * New leads appear without reloading: while the tab is visible the page asks
 * the server for fresh data every `seconds`. It goes through the same login
 * and the same database rules as any page view, so nobody sees more than
 * they are allowed to. When the shared queue grows, a short notice says so.
 */
export function LiveRefresh({ seconds = 30, queueCount }: { seconds?: number; queueCount?: number }) {
  const router = useRouter();
  const last = useRef(queueCount);
  const [added, setAdded] = useState(0);

  useEffect(() => {
    if (queueCount !== undefined && last.current !== undefined && queueCount > last.current) {
      const diff = queueCount - last.current;
      // A notice for a change that happened on the server — not derived state.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAdded(diff);
      const t = setTimeout(() => setAdded(0), 15000);
      last.current = queueCount;
      return () => clearTimeout(t);
    }
    last.current = queueCount;
  }, [queueCount]);

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const id = setInterval(tick, seconds * 1000);
    const onVisible = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [router, seconds]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center lg:bottom-6">
      {added > 0 ? (
        <p className="pointer-events-auto rounded-full bg-navy px-4 py-2 text-sm font-semibold text-white shadow-lg">
          {added === 1 ? "1 nyt lead i den fælles kø" : `${added} nye leads i den fælles kø`}
        </p>
      ) : null}
    </div>
  );
}
