import { statement, type Database } from "../server/db";
import { seedAdmin } from "./admin";
import { seedDemo } from "./demo";

/**
 * The admin seed is idempotent and always ensured. The demo seed runs once per
 * database and is never re-applied, even if it fails midway or its data is
 * later removed, so it cannot duplicate records.
 */
export async function runSeeds(db: Database, now = Date.now()): Promise<void> {
  await seedAdmin(db, now);
  await statement(
    db,
    "CREATE TABLE IF NOT EXISTS app_seeds(name text PRIMARY KEY NOT NULL, applied_at integer NOT NULL)",
  ).run();
  const claimed = await statement(
    db,
    "INSERT OR IGNORE INTO app_seeds(name,applied_at) VALUES('demo',?)",
    [now],
  ).run();
  if (!claimed.meta.changes) return;
  try {
    await seedDemo(db, now);
  } catch (error) {
    console.error(
      JSON.stringify({ event: "demo_seed_failed", message: String(error) }),
    );
  }
}
