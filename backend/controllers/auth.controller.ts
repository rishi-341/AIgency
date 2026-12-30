import type { RequestHandler } from "express";
import { AuthError, authenticateUser, createSessionToken, getSessionUser, registerUser, verifyOtp } from "../services/auth.service";
import { safeParseOtp, safeParseSignin, safeParseSignup } from "../models/auth-validation";
import { sessionCookieName } from "../middleware/session-auth";
import { presentAuthUser } from "../views/auth.view";

function validationMessage(issues: Array<{ message: string }>) {
  return issues.map((issue) => issue.message).join(" ");
}

function setSession(response: Parameters<RequestHandler>[1], userId: string) {
  const { token, maxAge } = createSessionToken(userId);
  response.cookie(sessionCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export const signup: RequestHandler = async (request, response, next) => {
  try {
    const parsed = safeParseSignup(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: validationMessage(parsed.error.issues) });
      return;
    }

    const challenge = await registerUser(parsed.data);
    response.status(202).json({ data: { email: challenge.email, purpose: challenge.purpose, otpSent: true } });
  } catch (error) {
    if (error instanceof AuthError) {
      response.status(error.status).json({ error: error.message });
      return;
    }
    next(error);
  }
};

export const signin: RequestHandler = async (request, response, next) => {
  try {
    const parsed = safeParseSignin(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: validationMessage(parsed.error.issues) });
      return;
    }

    const challenge = await authenticateUser(parsed.data);
    response.status(202).json({ data: { email: challenge.email, purpose: challenge.purpose, otpSent: true } });
  } catch (error) {
    if (error instanceof AuthError) {
      response.status(error.status).json({ error: error.message });
      return;
    }
    next(error);
  }
};

export const verify: RequestHandler = async (request, response, next) => {
  try {
    const parsed = safeParseOtp(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: validationMessage(parsed.error.issues) });
      return;
    }

    const user = await verifyOtp(parsed.data.email, parsed.data.code, parsed.data.purpose);
    setSession(response, user.id);
    response.json({ data: { user: presentAuthUser(user), otpVerified: true } });
  } catch (error) {
    if (error instanceof AuthError) {
      response.status(error.status).json({ error: error.message });
      return;
    }
    next(error);
  }
};

export const me: RequestHandler = async (_request, response, next) => {
  try {
    const userId = response.locals.authUserId;
    const user = await getSessionUser(userId);
    if (!user) {
      response.clearCookie(sessionCookieName, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
      response.status(401).json({ error: "Session is no longer valid." });
      return;
    }
    response.json({ data: { user: presentAuthUser(user) } });
  } catch (error) {
    next(error);
  }
};

export const signout: RequestHandler = (_request, response) => {
  response.clearCookie(sessionCookieName, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  response.status(204).end();
};

