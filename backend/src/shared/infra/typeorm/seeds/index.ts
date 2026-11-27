import type { DataSource } from "typeorm";
import { seedAdmin } from "./admin.seed";

/** Executado na inicialização da API, depois das migrações. É idempotente. */
export async function runSeeds(dataSource: DataSource): Promise<void> {
  await seedAdmin(dataSource);
}
