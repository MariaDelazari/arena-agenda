import type { Gym, User } from "../lib/types";
export type Database = Pick<D1Database, "prepare" | "batch">;
export type Row = Record<string, unknown>;
export function statement(
  db: Database,
  sql: string,
  values: unknown[] = [],
): D1PreparedStatement {
  return db.prepare(sql).bind(...values);
}
export async function one<T = Row>(
  db: Database,
  sql: string,
  values: unknown[] = [],
): Promise<T | null> {
  return statement(db, sql, values).first<T>();
}
export async function all<T = Row>(
  db: Database,
  sql: string,
  values: unknown[] = [],
): Promise<T[]> {
  return (await statement(db, sql, values).all<T>()).results;
}
export function toUser(row: Row): User {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone),
    role: row.role as User["role"],
    active: !!row.active,
    version: Number(row.version),
  };
}
export function toGym(row: Row): Gym {
  return {
    id: String(row.id),
    name: String(row.name),
    description: String(row.description),
    address: String(row.address),
    capacity: row.capacity === null ? null : Number(row.capacity),
    sports: JSON.parse(String(row.sports)),
    resources: JSON.parse(String(row.resources)),
    timezone: String(row.timezone),
    active: !!row.active,
    durations: JSON.parse(String(row.durations)),
    minLeadMinutes: Number(row.min_lead_minutes),
    maxLeadDays: Number(row.max_lead_days),
    cancelLeadMinutes: Number(row.cancel_lead_minutes),
    version: Number(row.version),
  };
}
export function audit(
  db: Database,
  actorId: string,
  entityType: string,
  entityId: string,
  action: string,
  now: number,
  details: unknown = {},
): D1PreparedStatement {
  return statement(
    db,
    "INSERT INTO audit_events(id,actor_id,entity_type,entity_id,action,details,created_at) VALUES(?,?,?,?,?,?,?)",
    [
      crypto.randomUUID(),
      actorId,
      entityType,
      entityId,
      action,
      JSON.stringify(details),
      now,
    ],
  );
}
