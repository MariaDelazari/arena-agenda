import { app } from "./app";
import { env } from "./config/env";
import { AppDataSource } from "./shared/infra/database/dataSource";

async function start() {
  await AppDataSource.initialize();
  app.listen(env.PORT, () => console.log(`API do Arena Fácil em http://localhost:${env.PORT}/api`));
}

start().catch((error) => {
  console.error("Falha ao iniciar a API:", error);
  process.exit(1);
});
