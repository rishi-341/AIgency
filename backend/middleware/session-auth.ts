import type { RequestHandler } from "express";
import { verifySessionToken } from "../services/auth.service";

export const sessionCookieName = "aigency_session";

export function readSessionToken(cookieHeader: string | undefined, authorization: string | undefined) {
  const bearer = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (bearer) return bearer;

  for (const entry of cookieHeader?.split(";") ?? []) {
    const separator = entry.indexOf("=");
    if (separator < 0 || entry.slice(0, separator).trim() !== sessionCookieName) continue;
    try {
      return decodeURIComponent(entry.slice(separator + 1).trim());
    } catch {
      return undefined;
    }
  }
  return undefined;
}

export const requireSession: RequestHandler = (request, response, next) => {
  const token = readSessionToken(request.header("cookie"), request.header("authorization"));
  const userId = token ? verifySessionToken(token) : null;
  if (!userId) {
    response.status(401).json({ error: "Sign in to continue." });
    return;
  }
  response.locals.authUserId = userId;
  next();
};
