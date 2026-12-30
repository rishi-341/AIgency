import { randomBytes, scrypt as scryptCallback } from "node:crypto";
import { promisify } from "node:util";
import { eq, and, desc } from "drizzle-orm";
import type { AnyPgTable } from "drizzle-orm/pg-core";
import { db } from "../database/client";
import { schema } from "../models/schema";
import { parseCreate, parseUpdate, type ResourceName } from "../models/validation";
import { presentResource } from "../views/resource.view";

const scrypt = promisify(scryptCallback);
function tableFor(resource: ResourceName) {
  return schema[resource] as AnyPgTable;
}

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("base64url");
  const hash = await scrypt(password, salt, 64) as Buffer;
  return `scrypt$${salt}$${hash.toString("base64url")}`;
}

function pagination(url: URL) {
  const limitValue = Number(url.searchParams.get("limit") ?? 50);
  const offsetValue = Number(url.searchParams.get("offset") ?? 0);
  return {
    limit: Number.isFinite(limitValue) ? Math.min(Math.max(Math.trunc(limitValue), 1), 100) : 50,
    offset: Number.isFinite(offsetValue) ? Math.max(Math.trunc(offsetValue), 0) : 0,
  };
}

export async function listResource(resource: ResourceName, url: URL, isPublic: boolean) {
  const table = tableFor(resource);
  const { limit, offset } = pagination(url);
  const query = db.select().from(table);
  const rows = resource === "specialists" && isPublic
    ? await query.where(eq((table as any).isActive, true)).orderBy((table as any).name).limit(limit).offset(offset)
    : resource === "categories" && isPublic
      ? await query.orderBy((table as any).name).limit(limit).offset(offset)
      : resource === "messages"
        ? await query.orderBy(desc((table as any).createdAt)).limit(limit).offset(offset)
        : await query.limit(limit).offset(offset);
  return rows.map((row) => presentResource(resource, row as Record<string, unknown>, isPublic));
}

export async function getResource(resource: ResourceName, id: string, isPublic: boolean) {
  const table = tableFor(resource);
  const rows = resource === "specialists" && isPublic
    ? await db.select().from(table).where(and(eq((table as any).id, id), eq((table as any).isActive, true))).limit(1)
    : await db.select().from(table).where(eq((table as any).id, id)).limit(1);
  return rows[0] ? presentResource(resource, rows[0] as Record<string, unknown>, isPublic) : null;
}

export async function createResource(resource: ResourceName, body: unknown) {
  const parsed = parseCreate(resource, body);
  if (!parsed.success) return { error: parsed.error.flatten(), status: 400 as const };

  const values = { ...parsed.data } as Record<string, unknown>;
  if (resource === "users") {
    const password = values.password as string;
    delete values.password;
    values.passwordHash = await hashPassword(password);
  }

  const table = tableFor(resource);
  const rows = await db.insert(table).values(values as never).returning();
  return { data: presentResource(resource, rows[0] as Record<string, unknown>), status: 201 as const };
}

export async function updateResource(resource: ResourceName, id: string, body: unknown) {
  const parsed = parseUpdate(resource, body);
  if (!parsed.success) return { error: parsed.error.flatten(), status: 400 as const };
  if (Object.keys(parsed.data).length === 0) return { error: "Provide at least one field to update.", status: 400 as const };

  const values = { ...parsed.data } as Record<string, unknown>;
  if (resource === "users" && typeof values.password === "string") {
    values.passwordHash = await hashPassword(values.password);
    delete values.password;
  }
  const table = tableFor(resource);
  const rows = await db.update(table).set({ ...values, ...(resource !== "messages" && resource !== "categories" && resource !== "tools" && resource !== "plugins" && resource !== "files" ? { updatedAt: new Date() } : {}) } as never).where(eq((table as any).id, id)).returning();
  return rows[0] ? { data: presentResource(resource, rows[0] as Record<string, unknown>), status: 200 as const } : { error: "Record not found.", status: 404 as const };
}

export async function deleteResource(resource: ResourceName, id: string) {
  const table = tableFor(resource);
  const rows = await db.delete(table).where(eq((table as any).id, id)).returning({ id: (table as any).id });
  return rows[0] ? { data: { id }, status: 200 as const } : { error: "Record not found.", status: 404 as const };
}
