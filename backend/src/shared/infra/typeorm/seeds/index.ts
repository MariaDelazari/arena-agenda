import { postgresConnection } from "@/shared/infra/database/connection";
import { adminSeeder } from "./admin.seeder";
import { demoSeeder } from "./demo.seeder";

async function seed() {
  await postgresConnection.initialize();

  try {
    const admin = await adminSeeder(postgresConnection);
    if (process.env.SEED_DEMO !== "false") await demoSeeder(postgresConnection, admin);
    console.log("Seeds executados com sucesso.");
  } catch (error) {
    console.error("Erro ao executar os seeds:", error);
    process.exitCode = 1;
  } finally {
    await postgresConnection.destroy();
  }
}

seed();
