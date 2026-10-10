/// <reference types="vite/client" />
import { env } from "cloudflare:workers";
import { runSeeds } from "../seeds";
import { applyMigrations } from "./migrate";

const migrations = Object.fromEntries(
  Object.entries(
    import.meta.glob("../drizzle/*.sql", {
      query: "?raw",
      import: "default",
      eager: true,
    }) as Record<string, string>,
  ).map(([path, sql]) => [path.split("/").pop()!, sql]),
);

let ready: Promise<void> | undefined;

/** Returns the D1 database, applying migrations and seeds on first use. */
export async function getDatabase(): Promise<D1Database> {
  const db = env.ARENA_DB;
  if (!db)
    throw new Error("O binding persistente ARENA_DB não está configurado.");
  ready ??= (async () => {
    await applyMigrations(db, migrations);
    await runSeeds(db);
  })().catch((error) => {
    ready = undefined;
    throw error;
  });
  await ready;
  return db;
}
