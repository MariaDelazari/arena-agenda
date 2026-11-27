import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { errorHandler } from "./shared/infra/http/middlewares/errorHandler";
import { routes } from "./shared/infra/http/routes";

export const app = express();

app.disable("x-powered-by");
app.use(cors({ origin: env.CORS_ORIGIN.split(","), credentials: true }));
app.use(express.json({ limit: "32kb" }));
app.use(cookieParser());
app.use("/api", routes);
app.use("/api", (_request, response) => {
  response.status(404).json({ code: "NOT_FOUND", message: "Endpoint não encontrado." });
});
app.use(errorHandler);
