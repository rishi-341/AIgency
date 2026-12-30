import express from "express";
import authRoutes from "./routes/auth.routes";
import resourceRoutes from "./routes/resource.routes";
import { errorHandler, notFound } from "./middleware/error-handler";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "1mb", strict: true }));

const configuredOrigins = (process.env.FRONTEND_ORIGIN ?? "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use((request, response, next) => {
  const origin = request.header("origin");
  if (origin && configuredOrigins.includes(origin)) {
    response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Access-Control-Allow-Credentials", "true");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    response.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
    response.vary("Origin");
  }
  if (request.method === "OPTIONS") {
    response.status(204).end();
    return;
  }
  next();
});

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api", resourceRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
