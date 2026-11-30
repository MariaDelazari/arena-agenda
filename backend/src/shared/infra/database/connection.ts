import "reflect-metadata";
import pg from "pg";
import { DataSource } from "typeorm";
import { env } from "@/config/envConfig";
import { AuditEvent } from "@/modules/audit/infra/typeorm/entities/AuditEvent";
import { PasswordReset } from "@/modules/auth/infra/typeorm/entities/PasswordReset";
import { Session } from "@/modules/auth/infra/typeorm/entities/Session";
import { Client } from "@/modules/clients/infra/typeorm/entities/Client";
import { Employee } from "@/modules/employees/infra/typeorm/entities/Employee";
import { RequestLog } from "@/modules/logs/infra/typeorm/entities/RequestLog";
import { DateException } from "@/modules/gyms/infra/typeorm/entities/DateException";
import { Gym } from "@/modules/gyms/infra/typeorm/entities/Gym";
import { WeeklyHour } from "@/modules/gyms/infra/typeorm/entities/WeeklyHour";
import { Person } from "@/modules/people/infra/typeorm/entities/Person";
import { PermissionGroup } from "@/modules/permission_groups/infra/typeorm/entities/PermissionGroup";
import { OccupiedSlot } from "@/modules/reservations/infra/typeorm/entities/OccupiedSlot";
import { Reservation } from "@/modules/reservations/infra/typeorm/entities/Reservation";
import { Sponsor } from "@/modules/sponsors/infra/typeorm/entities/Sponsor";
import { User } from "@/modules/users/infra/typeorm/entities/User";

pg.types.setTypeParser(pg.types.builtins.DATE, (value: string) => value);

export const postgresConnection = new DataSource({
  type: "postgres",
  host: env.POSTGRES_HOST,
  port: env.POSTGRES_PORT,
  username: env.POSTGRES_USER,
  password: env.POSTGRES_PASSWORD,
  database: env.POSTGRES_DB,
  entities: [Person, User, PermissionGroup, Employee, Client, Sponsor, Session, PasswordReset, Gym, WeeklyHour, DateException, Reservation, OccupiedSlot, AuditEvent, RequestLog],
  migrations: ["./src/shared/infra/typeorm/migrations/*.ts"],
  migrationsRun: true,
  extra: { options: `-c timezone=${env.TZ}` },
});

const RETRY_INTERVAL = 5000;

export async function initializePostgres(): Promise<void> {
  while (!postgresConnection.isInitialized) {
    try {
      await postgresConnection.initialize();
      console.log("Conexão do TypeORM com o PostgreSQL iniciada.");
    } catch (error) {
      console.error("Falha ao conectar ao PostgreSQL. Nova tentativa em 5 segundos.", error);
      await new Promise((resolve) => setTimeout(resolve, RETRY_INTERVAL));
    }
  }
}
