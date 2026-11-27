import "reflect-metadata";
import { types } from "pg";
import { DataSource } from "typeorm";
import { env } from "../../../config/envConfig";
import { AuditEvent } from "../../../modules/audit/infra/typeorm/entities/AuditEvent";
import { Session } from "../../../modules/auth/infra/typeorm/entities/Session";
import { DateException } from "../../../modules/gyms/infra/typeorm/entities/DateException";
import { Gym } from "../../../modules/gyms/infra/typeorm/entities/Gym";
import { WeeklyHour } from "../../../modules/gyms/infra/typeorm/entities/WeeklyHour";
import { OccupiedSlot } from "../../../modules/reservations/infra/typeorm/entities/OccupiedSlot";
import { Reservation } from "../../../modules/reservations/infra/typeorm/entities/Reservation";
import { User } from "../../../modules/users/infra/typeorm/entities/User";

// Colunas "date" chegam como "YYYY-MM-DD", sem conversão de fuso.
types.setTypeParser(types.builtins.DATE, (value: string) => value);

export const postgresConnection = new DataSource({
  type: "postgres",
  host: env.POSTGRES_HOST,
  port: env.POSTGRES_PORT,
  username: env.POSTGRES_USER,
  password: env.POSTGRES_PASSWORD,
  database: env.POSTGRES_DB,
  entities: [User, Session, Gym, WeeklyHour, DateException, Reservation, OccupiedSlot, AuditEvent],
  migrations: [__dirname + "/../typeorm/migrations/*.js"],
  migrationsRun: true,
  extra: { options: `-c timezone=${env.TZ}` },
});

const RETRY_INTERVAL = 5000;

/** Conecta ao PostgreSQL (aplicando as migrações pendentes), tentando de novo se ele ainda não estiver pronto. */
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
