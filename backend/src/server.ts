import app from "./app";
import { env } from "./config/envConfig";
import { initializePostgres } from "./shared/infra/database/connection";

initializePostgres().then(() => {
  app.listen(env.PORT, () => {
    console.log(`API do Arena Fácil em http://localhost:${env.PORT}/api`);
  });
});
