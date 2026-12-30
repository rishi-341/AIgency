import { createHash, timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";
import type { ResourceName } from "../models/validation";

const publicCatalogs = new Set<ResourceName>(["categories", "specialists"]);

export function parseResourceName(value: string): ResourceName | undefined {
  if (value === "file-chunks") return "fileChunks";
  return ["categories", "users", "specialists", "chats", "messages", "memories", "files", "fileChunks", "tools", "plugins"].includes(value)
    ? value as ResourceName
    : undefined;
}

export const authorizeApi: RequestHandler = (request, response, next) => {
  const param = request.params.resource;
  const resource = typeof param === "string" ? parseResourceName(param) : undefined;
  if (!resource) return response.status(404).json({ error: "Unknown resource." });
  response.locals.resource = resource;
  response.locals.isPublicCatalog = request.method === "GET" && publicCatalogs.has(resource);
  if (response.locals.isPublicCatalog) return next();

  const configuredToken = process.env.API_ADMIN_TOKEN;
  if (!configuredToken) return response.status(503).json({ error: "API access is not configured." });
  const suppliedToken = request.header("authorization")?.replace(/^Bearer\s+/i, "");
  if (!suppliedToken) return response.status(401).json({ error: "Unauthorized." });

  const expected = createHash("sha256").update(configuredToken).digest();
  const actual = createHash("sha256").update(suppliedToken).digest();
  if (!timingSafeEqual(expected, actual)) return response.status(401).json({ error: "Unauthorized." });
  return next();
};
