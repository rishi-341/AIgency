import { resolve } from "node:path";
import dotenv from "dotenv";

async function startServer() {
  dotenv.config({ path: resolve(process.cwd(), "../.env") });
  dotenv.config({ path: resolve(process.cwd(), "../.env.local") });
  dotenv.config({ path: resolve(process.cwd(), ".env") });

  const [{ default: app }, { pool }] = await Promise.all([import("./app"), import("./database/client")]);
  const port = Number(process.env.BACKEND_PORT ?? 4000);
  const server = app.listen(port, () => {
    console.log(`AIgency API listening on port ${port}`);
  });

  const shutdown = () => {
    server.close(() => {
      void pool.end().finally(() => process.exit(0));
    });
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

void startServer().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  const safeMessage = message.replace(/postgres(?:ql)?:\/\/[^\s"'`]+/gi, "[redacted database URL]");
  console.error("Could not start the API server:", safeMessage);
  process.exitCode = 1;
});
