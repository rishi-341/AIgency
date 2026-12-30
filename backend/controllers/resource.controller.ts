import type { RequestHandler } from "express";
import { z } from "zod";
import { parseResourceName } from "../middleware/api-auth";
import { createResource, deleteResource, getResource, listResource, updateResource } from "../services/resource.service";

const uuid = z.string().uuid();

function currentResource(value: string | string[] | undefined) {
  return typeof value === "string" ? parseResourceName(value) : undefined;
}

export const list: RequestHandler = async (request, response) => {
  const resource = currentResource(request.params.resource);
  if (!resource) {
    response.status(404).json({ error: "Unknown resource." });
    return;
  }
  const url = new URL(request.originalUrl, "http://localhost");
  const data = await listResource(resource, url, Boolean(response.locals.isPublicCatalog));
  response.json({ data });
};

export const getOne: RequestHandler = async (request, response) => {
  const resource = currentResource(request.params.resource);
  if (!resource) {
    response.status(404).json({ error: "Unknown resource." });
    return;
  }
  const id = request.params.id;
  if (typeof id !== "string" || !uuid.safeParse(id).success) {
    response.status(400).json({ error: "Invalid record ID." });
    return;
  }
  const data = await getResource(resource, id, Boolean(response.locals.isPublicCatalog));
  if (!data) {
    response.status(404).json({ error: "Record not found." });
    return;
  }
  response.json({ data });
};

export const create: RequestHandler = async (request, response) => {
  const resource = currentResource(request.params.resource);
  if (!resource) {
    response.status(404).json({ error: "Unknown resource." });
    return;
  }
  const result = await createResource(resource, request.body);
  if ("error" in result) {
    response.status(result.status).json({ error: result.error });
    return;
  }
  response.status(result.status).json({ data: result.data });
};

export const update: RequestHandler = async (request, response) => {
  const resource = currentResource(request.params.resource);
  if (!resource) {
    response.status(404).json({ error: "Unknown resource." });
    return;
  }
  const id = request.params.id;
  if (typeof id !== "string" || !uuid.safeParse(id).success) {
    response.status(400).json({ error: "Invalid record ID." });
    return;
  }
  const result = await updateResource(resource, id, request.body);
  if ("error" in result) {
    response.status(result.status).json({ error: result.error });
    return;
  }
  response.status(result.status).json({ data: result.data });
};

export const remove: RequestHandler = async (request, response) => {
  const resource = currentResource(request.params.resource);
  if (!resource) {
    response.status(404).json({ error: "Unknown resource." });
    return;
  }
  const id = request.params.id;
  if (typeof id !== "string" || !uuid.safeParse(id).success) {
    response.status(400).json({ error: "Invalid record ID." });
    return;
  }
  const result = await deleteResource(resource, id);
  if ("error" in result) {
    response.status(result.status).json({ error: result.error });
    return;
  }
  response.json({ data: result.data });
};
