import "reflect-metadata";
import { types } from "pg";
import { DataSource } from "typeorm";
import { env } from "../../../config/env";
import { AuditEvent } from "../../../modules/audit/entities/AuditEvent";
import { DateException } from "../../../modules/gyms/entities/DateException";
import { Gym } from "../../../modules/gyms/entities/Gym";
import { WeeklyHour } from "../../../modules/gyms/entities/WeeklyHour";
import { OccupiedSlot } from "../../../modules/reservations/entities/OccupiedSlot";
import { Reservation } from "../../../modules/reservations/entities/Reservation";
import { Session } from "../../../modules/users/entities/Session";
import { User } from "../../../modules/users/entities/User";

// Colunas "date" chegam como "YYYY-MM-DD", sem conversão de fuso.
types.setTypeParser(types.builtins.DATE, (value) => value);

export const AppDataSource = new DataSource({
  type: "postgres",
  host: env.POSTGRES_HOST,
  port: env.POSTGRES_PORT,
  username: env.POSTGRES_USER,
  password: env.POSTGRES_PASSWORD,
  database: env.POSTGRES_DB,
  entities: [User, Session, Gym, WeeklyHour, DateException, Reservation, OccupiedSlot, AuditEvent],
  migrations: [__dirname + "/../typeorm/migrations/*.{ts,js}"],
  migrationsRun: true,
});
