import { execFileSync } from "node:child_process";
import path from "node:path";

/** Fresh local database from the migrations, plus the fictitious demo data. */
export default function globalSetup() {
  const root = path.resolve(__dirname, "../..");
  const env = {
    ...process.env,
    PGHOST: process.env.PGHOST ?? "/tmp",
    PGPORT: process.env.PGPORT ?? "5499",
    PGUSER: process.env.PGUSER ?? "postgres",
    CRM_LOCAL_DATABASE_URL:
      process.env.CRM_LOCAL_DATABASE_URL ?? "postgres://postgres@localhost/crm_e2e?host=/tmp&port=5499",
  };
  execFileSync(path.join(root, "scripts/local-db.sh"), ["crm_e2e"], { env, stdio: "inherit" });
  execFileSync("node", [path.join(root, "scripts/demo-seed.mjs")], { env, stdio: "inherit" });
  // A signed-in account WITHOUT a staff role, to prove it gets nothing.
  execFileSync(
    "psql",
    ["-q", "-d", "crm_e2e", "-c", "insert into auth.users (email) values ('kunde.uden.rolle@example.com')"],
    { env, stdio: "inherit" },
  );
}
