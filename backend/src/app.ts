import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import z from "zod";
import { env } from "./config/envConfig";
import { errorHandler } from "./shared/infra/http/middleware/errorHandler";
import { routes } from "./shared/infra/http/routes/routes";

z.config(z.locales.ptBR());

const app = express();

app.disable("x-powered-by");
app.disable("etag");
app.use((_request, response, next) => {
  response.set("Cache-Control", "no-store");
  next();
});
app.use(cors({ origin: env.CORS.split(","), credentials: true }));
app.use(express.json({ limit: "32kb" }));
app.use(cookieParser());
app.use("/api", routes);

app.use(errorHandler);

export default app;
