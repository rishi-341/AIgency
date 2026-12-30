import type { ErrorRequestHandler, RequestHandler } from "express";

export const notFound: RequestHandler = (_request, response) => {
  response.status(404).json({ error: "Endpoint not found." });
};

export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  if (error instanceof Error && error.message.startsWith("Email delivery is not configured.")) {
    response.status(503).json({ error: error.message });
    return;
  }

  if (error instanceof SyntaxError) {
    response.status(400).json({ error: "Request body must be valid JSON." });
    return;
  }

  const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
  if (code === "23505") {
    response.status(409).json({ error: "A record with those unique values already exists." });
    return;
  }
  if (["23503", "23502", "23514", "22P02"].includes(code)) {
    response.status(400).json({ error: "The request conflicts with database constraints." });
    return;
  }

  response.status(500).json({ error: "The request could not be completed." });
};
