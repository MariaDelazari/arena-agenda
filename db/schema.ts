import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const users = sqliteTable(
  "users",
  {
    id: text("id").primaryKey(),
    subject: text("subject").notNull(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    phone: text("phone").notNull().default(""),
    passwordHash: text("password_hash").notNull(),
    role: text("role").notNull().default("USER"),
    active: integer("active").notNull().default(1),
    version: integer("version").notNull().default(1),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [
    uniqueIndex("users_subject_uq").on(t.subject),
    uniqueIndex("users_email_uq").on(t.email),
    check("users_role_ck", sql`${t.role} IN ('ADMIN','USER')`),
    check("users_active_ck", sql`${t.active} IN (0,1)`),
  ],
);
export const settings = sqliteTable(
  "workspace_settings",
  {
    id: integer("id").primaryKey(),
    ownerSubject: text("owner_subject").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [check("settings_singleton_ck", sql`${t.id} = 1`)],
);
export const sessions = sqliteTable(
  "sessions",
  {
    tokenHash: text("token_hash").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: integer("expires_at").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [
    index("sessions_user_idx").on(t.userId),
    index("sessions_expiry_idx").on(t.expiresAt),
  ],
);
export const authAttempts = sqliteTable("auth_attempts", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetsAt: integer("resets_at").notNull(),
});
export const gyms = sqliteTable(
  "gyms",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    address: text("address").notNull(),
    capacity: integer("capacity"),
    sports: text("sports").notNull().default("[]"),
    resources: text("resources").notNull().default("[]"),
    timezone: text("timezone").notNull().default("America/Sao_Paulo"),
    active: integer("active").notNull().default(1),
    durations: text("durations").notNull().default("[30,60,90,120]"),
    minLeadMinutes: integer("min_lead_minutes").notNull().default(60),
    maxLeadDays: integer("max_lead_days").notNull().default(60),
    cancelLeadMinutes: integer("cancel_lead_minutes").notNull().default(60),
    version: integer("version").notNull().default(1),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [
    index("gyms_active_name_idx").on(t.active, t.name),
    check("gyms_active_ck", sql`${t.active} IN (0,1)`),
    check("gyms_capacity_ck", sql`${t.capacity} IS NULL OR ${t.capacity} > 0`),
    check(
      "gyms_policy_ck",
      sql`${t.minLeadMinutes} >= 0 AND ${t.maxLeadDays} BETWEEN 1 AND 365 AND ${t.cancelLeadMinutes} >= 0`,
    ),
    check(
      "gyms_json_ck",
      sql`json_valid(${t.sports}) AND json_valid(${t.resources}) AND json_valid(${t.durations})`,
    ),
  ],
);
export const hours = sqliteTable(
  "weekly_hours",
  {
    id: text("id").primaryKey(),
    gymId: text("gym_id")
      .notNull()
      .references(() => gyms.id, { onDelete: "cascade" }),
    weekday: integer("weekday").notNull(),
    opens: integer("opens").notNull(),
    closes: integer("closes").notNull(),
  },
  (t) => [
    index("hours_gym_day_idx").on(t.gymId, t.weekday),
    check(
      "hours_grid_ck",
      sql`${t.weekday} BETWEEN 0 AND 6 AND ${t.opens} >= 0 AND ${t.closes} <= 1440 AND ${t.opens} < ${t.closes} AND ${t.opens} % 30 = 0 AND ${t.closes} % 30 = 0`,
    ),
  ],
);
export const exceptions = sqliteTable(
  "date_exceptions",
  {
    id: text("id").primaryKey(),
    gymId: text("gym_id")
      .notNull()
      .references(() => gyms.id, { onDelete: "cascade" }),
    date: text("date").notNull(),
    closed: integer("closed").notNull().default(0),
    windows: text("windows").notNull().default("[]"),
    reason: text("reason").notNull().default(""),
  },
  (t) => [
    uniqueIndex("exceptions_gym_date_uq").on(t.gymId, t.date),
    check(
      "exceptions_json_ck",
      sql`json_valid(${t.windows}) AND ${t.closed} IN (0,1)`,
    ),
  ],
);
export const entries = sqliteTable(
  "entries",
  {
    id: text("id").primaryKey(),
    gymId: text("gym_id")
      .notNull()
      .references(() => gyms.id, { onDelete: "restrict" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    kind: text("kind").notNull(),
    date: text("date").notNull(),
    starts: integer("starts").notNull(),
    ends: integer("ends").notNull(),
    startEpoch: integer("start_epoch").notNull(),
    endEpoch: integer("end_epoch").notNull(),
    status: text("status").notNull().default("CONFIRMED"),
    title: text("title").notNull(),
    notes: text("notes").notNull().default(""),
    version: integer("version").notNull().default(1),
    policyVersion: integer("policy_version").notNull(),
    requestKey: text("request_key").notNull(),
    payloadHash: text("payload_hash").notNull(),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [
    uniqueIndex("entries_request_uq").on(t.userId, t.requestKey),
    index("entries_gym_date_idx").on(t.gymId, t.date, t.status),
    index("entries_user_date_idx").on(t.userId, t.date),
    check("entries_kind_ck", sql`${t.kind} IN ('BOOKING','BLOCK')`),
    check("entries_status_ck", sql`${t.status} IN ('CONFIRMED','CANCELLED')`),
    check(
      "entries_grid_ck",
      sql`${t.starts} >= 0 AND ${t.ends} <= 1440 AND ${t.starts} < ${t.ends} AND ${t.starts} % 30 = 0 AND ${t.ends} % 30 = 0`,
    ),
    check("entries_epoch_ck", sql`${t.endEpoch} > ${t.startEpoch}`),
    check(
      "entries_date_ck",
      sql`length(${t.date}) = 10 AND ${t.date} GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date(${t.date}, '+0 days') = ${t.date}`,
    ),
  ],
);
export const occupiedSlots = sqliteTable(
  "occupied_slots",
  {
    gymId: text("gym_id")
      .notNull()
      .references(() => gyms.id),
    date: text("date").notNull(),
    minute: integer("minute").notNull(),
    entryId: text("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.gymId, t.date, t.minute] }),
    index("slots_entry_idx").on(t.entryId),
    check(
      "slots_grid_ck",
      sql`${t.minute} >= 0 AND ${t.minute} < 1440 AND ${t.minute} % 30 = 0`,
    ),
  ],
);
export const auditEvents = sqliteTable(
  "audit_events",
  {
    id: text("id").primaryKey(),
    actorId: text("actor_id")
      .notNull()
      .references(() => users.id),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    action: text("action").notNull(),
    details: text("details").notNull().default("{}"),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("audit_entity_idx").on(t.entityType, t.entityId, t.createdAt)],
);

export const operationGuards = sqliteTable(
  "operation_guards",
  { id: text("id").primaryKey(), passed: integer("passed").notNull() },
  (t) => [check("guard_passed_ck", sql`${t.passed} = 1`)],
);

export const entryTimezones = sqliteTable("entry_timezones", {
  entryId: text("entry_id")
    .primaryKey()
    .references(() => entries.id, { onDelete: "cascade" }),
  timezone: text("timezone").notNull(),
});
