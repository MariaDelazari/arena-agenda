import { AppError } from "../domain/errors";
import { statement, type Database } from "./db";
/** Guards execute inside the same transaction as every dependent mutation. */
export function guardStatement(
  db: Database,
  id: string,
  predicate: string,
  values: unknown[] = [],
): D1PreparedStatement {
  return statement(
    db,
    `INSERT INTO operation_guards(id,passed) VALUES(?,CASE WHEN (${predicate}) THEN 1 ELSE 0 END)`,
    [id, ...values],
  );
}
export async function atomic<T = Record<string, unknown>>(
  db: Database,
  queries: D1PreparedStatement[],
  guardIds: string[],
  error: AppError,
): Promise<D1Result<T>[]> {
  try {
    return await db.batch<T>([
      ...queries,
      ...guardIds.map((id) =>
        statement(db, "DELETE FROM operation_guards WHERE id=?", [id]),
      ),
    ]);
  } catch (cause) {
    if (
      String(cause).includes("guard_passed_ck") ||
      String((cause as Error)?.cause).includes("guard_passed_ck")
    )
      throw error;
    throw cause;
  }
}
export function containedWindow(entry: string): string {
  return `CASE WHEN EXISTS(SELECT 1 FROM date_exceptions x WHERE x.gym_id=${entry}.gym_id AND x.date=${entry}.date)
THEN EXISTS(SELECT 1 FROM date_exceptions x,json_each(x.windows) w WHERE x.gym_id=${entry}.gym_id AND x.date=${entry}.date AND x.closed=0 AND json_extract(w.value,'$.opens')<=${entry}.starts AND json_extract(w.value,'$.closes')>=${entry}.ends)
ELSE EXISTS(SELECT 1 FROM weekly_hours h WHERE h.gym_id=${entry}.gym_id AND h.weekday=CAST(strftime('%w',${entry}.date) AS INTEGER) AND h.opens<=${entry}.starts AND h.closes>=${entry}.ends) END`;
}
export function gymIntegrityPredicate(): string {
  return `EXISTS(SELECT 1 FROM gyms WHERE id=? AND version=?) AND NOT EXISTS(SELECT 1 FROM entries e JOIN gyms g ON g.id=e.gym_id LEFT JOIN entry_timezones t ON t.entry_id=e.id WHERE g.id=? AND e.status='CONFIRMED' AND e.start_epoch>? AND (g.active=0 OR COALESCE(t.timezone,g.timezone)<>g.timezone OR (e.kind='BOOKING' AND (NOT EXISTS(SELECT 1 FROM json_each(g.durations) d WHERE d.value=e.ends-e.starts) OR NOT (${containedWindow("e")})))))`;
}
export function insertOccupations(
  db: Database,
  id: string,
): D1PreparedStatement {
  return statement(
    db,
    `INSERT INTO occupied_slots(gym_id,date,minute,entry_id) SELECT e.gym_id,e.date,n*30,e.id FROM entries e JOIN (WITH RECURSIVE s(n) AS (SELECT 0 UNION ALL SELECT n+1 FROM s WHERE n<47) SELECT n FROM s) ON 1=1 WHERE e.id=? AND e.status='CONFIRMED' AND n*30>=e.starts AND n*30<e.ends`,
    [id],
  );
}
