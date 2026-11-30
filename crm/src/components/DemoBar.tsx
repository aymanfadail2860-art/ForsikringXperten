import { leaveDemo, resetDemo, switchDemoRole } from "@/app/demo/actions";

/** Always visible in demo mode, on every page. */
export function DemoBar({ role }: { role: string }) {
  return (
    <div role="status" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-today-bg px-4 py-2 text-sm text-today lg:px-8">
      <p className="font-bold">
        Demotilstand <span className="font-medium">· fiktive data · dine ændringer gemmes kun i denne browser</span>
      </p>
      <div className="flex items-center gap-3 font-semibold">
        <form action={switchDemoRole}>
          <button name="as" value={role === "admin" ? "advisor" : "admin"} className="underline underline-offset-4">
            {role === "admin" ? "Se som rådgiver" : "Se som administrator"}
          </button>
        </form>
        <form action={resetDemo}>
          <button className="underline underline-offset-4">Nulstil demo</button>
        </form>
        <form action={leaveDemo}>
          <button className="underline underline-offset-4">Afslut</button>
        </form>
      </div>
    </div>
  );
}
