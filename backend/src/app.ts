import cors from "cors";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import authRouter from "./routes/auth.routes";
import leadRouter from "./routes/lead.routes";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import { env } from "./config/env";
import { requestIdMiddleware } from "./middleware/request-id.middleware";
import { openApiDocument } from "./docs/openapi";

const app = express();
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.NODE_ENV === "test",
  message: {
    success: false,
    message: "Too many requests, please try again later."
  }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.NODE_ENV === "test",
  message: {
    success: false,
    message: "Too many authentication attempts, please try again later."
  }
});

morgan.token("request-id", (req) => (req as { requestId?: string }).requestId ?? "-");

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());
app.use(requestIdMiddleware);
app.use(apiLimiter);
app.use(morgan(":method :url :status :response-time ms - reqId=:request-id"));

app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({ success: true, message: "Backend is healthy" });
});

app.get("/api/v1/openapi.json", (_req, res) => {
  res.status(200).json(openApiDocument);
});

app.use("/api/v1/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument, { explorer: true }));

app.use("/api/v1/auth", authLimiter, authRouter);
app.use("/api/v1/leads", leadRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
