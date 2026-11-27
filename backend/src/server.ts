import { app } from "./app";
import { env } from "./config/env";
import { AppDataSource } from "./shared/infra/database/dataSource";
import { runSeeds } from "./shared/infra/typeorm/seeds";

async function start() {
  await AppDataSource.initialize();
  await runSeeds(AppDataSource);
  app.listen(env.PORT, () => console.log(`API do Arena Fácil em http://localhost:${env.PORT}/api`));
}

start().catch((error) => {
  console.error("Falha ao iniciar a API:", error);
  process.exit(1);
});
