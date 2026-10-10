import { all, statement, type Database } from "../server/db";

/** Applies each pending Drizzle SQL file once, in name order, atomically. */
export async function applyMigrations(
  db: Database,
  migrations: Record<string, string>,
  now = Date.now(),
): Promise<void> {
  await statement(
    db,
    "CREATE TABLE IF NOT EXISTS app_migrations(name text PRIMARY KEY NOT NULL, applied_at integer NOT NULL)",
  ).run();
  const applied = new Set(
    (await all<{ name: string }>(db, "SELECT name FROM app_migrations")).map(
      (r) => r.name,
    ),
  );
  for (const name of Object.keys(migrations).sort()) {
    if (applied.has(name)) continue;
    const statements = migrations[name]
      .split("--> statement-breakpoint")
      .map((sql) => sql.trim())
      .filter(Boolean)
      .map((sql) => statement(db, sql));
    await db.batch([
      ...statements,
      statement(
        db,
        "INSERT OR IGNORE INTO app_migrations(name,applied_at) VALUES(?,?)",
        [name, now],
      ),
    ]);
  }
}
