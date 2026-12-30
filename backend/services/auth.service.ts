import { randomBytes, randomInt, scrypt as scryptCallback, timingSafeEqual, createHmac } from "node:crypto";
import { promisify } from "node:util";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "../database/client";
import { users } from "../models/schema";
import type { SigninInput, SignupInput } from "../models/auth-validation";
import { sendOtpEmail } from "./email.service";

const scrypt = promisify(scryptCallback);
const issuer = "aigency-api";
const audience = "aigency-web";
const sessionSeconds = 60 * 60 * 12;
const otpLifetimeMs = 10 * 60 * 1000;
const maxOtpAttempts = 5;

export type AuthUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  accountType: string;
  role: string;
};

export class AuthError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = "AuthError";
  }
}

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("base64url");
  const derived = await scrypt(password, salt, 64) as Buffer;
  return `scrypt$${salt}$${derived.toString("base64url")}`;
}

async function verifyPassword(password: string, stored: string) {
  const [scheme, salt, encodedHash, extra] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !encodedHash || extra !== undefined) return false;
  let expected: Buffer;
  try {
    expected = Buffer.from(encodedHash, "base64url");
  } catch {
    return false;
  }
  if (expected.length !== 64) return false;
  const actual = await scrypt(password, salt, expected.length) as Buffer;
  return timingSafeEqual(expected, actual);
}

function signingSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new AuthError(503, "Authentication is not configured. Set a JWT_SECRET of at least 32 bytes.");
  }
  return secret;
}

function encode(value: unknown) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

export function createSessionToken(userId: string, now = Math.floor(Date.now() / 1000)) {
  const header = encode({ alg: "HS256", typ: "JWT" });
  const payload = encode({ sub: userId, iss: issuer, aud: audience, iat: now, exp: now + sessionSeconds });
  const content = `${header}.${payload}`;
  const signature = createHmac("sha256", signingSecret()).update(content).digest("base64url");
  return { token: `${content}.${signature}`, maxAge: sessionSeconds * 1000 };
}

const tokenPayloadSchema = z.object({
  sub: z.string().uuid(),
  iss: z.literal(issuer),
  aud: z.literal(audience),
  iat: z.number().int().positive(),
  exp: z.number().int().positive(),
});

export function verifySessionToken(token: string, now = Math.floor(Date.now() / 1000)) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, payload, signature] = parts;
    if (header !== encode({ alg: "HS256", typ: "JWT" })) return null;
    const expected = createHmac("sha256", signingSecret()).update(`${header}.${payload}`).digest();
    const supplied = Buffer.from(signature, "base64url");
    if (supplied.length !== expected.length || !timingSafeEqual(expected, supplied)) return null;
    const decoded = tokenPayloadSchema.safeParse(JSON.parse(Buffer.from(payload, "base64url").toString("utf8")));
    if (!decoded.success || decoded.data.exp <= now || decoded.data.iat > now + 60) return null;
    return decoded.data.sub;
  } catch {
    return null;
  }
}

function safeUser(user: AuthUser): AuthUser {
  return user;
}

function otpDigest(userId: string, purpose: "signup" | "signin", code: string) {
  return createHmac("sha256", signingSecret()).update(`otp:${userId}:${purpose}:${code}`).digest("hex");
}

async function issueOtp(userId: string, email: string, purpose: "signup" | "signin") {
  const code = randomInt(100000, 1000000).toString();
  await db.update(users).set({
    otpHash: otpDigest(userId, purpose, code),
    otpPurpose: purpose,
    otpExpiresAt: new Date(Date.now() + otpLifetimeMs),
    otpAttempts: 0,
  }).where(sql`${users.id} = ${userId}::uuid`);
  await sendOtpEmail(email, code);
}

export async function registerUser(input: SignupInput) {
  const existing = await db.select({ id: users.id, email: users.email, emailVerifiedAt: users.emailVerifiedAt }).from(users)
    .where(sql`lower(${users.email}) = ${input.email}`).limit(1);
  if (existing[0]?.emailVerifiedAt) throw new AuthError(409, "An account with this email already exists.");

  let account = existing[0];
  if (!account) {
    const passwordHash = await hashPassword(input.password);
    const [created] = await db.insert(users).values({
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      passwordHash,
      accountType: input.accountType,
    }).returning({ id: users.id, email: users.email });
    if (!created) throw new Error("User insert returned no row.");
    account = { ...created, emailVerifiedAt: null };
  }

  await issueOtp(account.id, account.email, "signup");
  return { email: account.email, purpose: "signup" as const };
}

export async function authenticateUser(input: SigninInput) {
  const [user] = await db.select({
    id: users.id,
    firstName: users.firstName,
    lastName: users.lastName,
    email: users.email,
    accountType: users.accountType,
    role: users.role,
    passwordHash: users.passwordHash,
    emailVerifiedAt: users.emailVerifiedAt,
  }).from(users).where(sql`lower(${users.email}) = ${input.email}`).limit(1);

  if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
    throw new AuthError(401, "Email or password is incorrect.");
  }

  const purpose = user.emailVerifiedAt ? "signin" : "signup";
  await issueOtp(user.id, user.email, purpose);
  return { email: user.email, purpose } as const;
}

export async function verifyOtp(email: string, code: string, purpose: "signup" | "signin") {
  const [user] = await db.select({
    id: users.id,
    firstName: users.firstName,
    lastName: users.lastName,
    email: users.email,
    accountType: users.accountType,
    role: users.role,
    emailVerifiedAt: users.emailVerifiedAt,
    otpHash: users.otpHash,
    otpPurpose: users.otpPurpose,
    otpExpiresAt: users.otpExpiresAt,
    otpAttempts: users.otpAttempts,
  }).from(users).where(sql`lower(${users.email}) = ${email}`).limit(1);

  if (!user || user.otpPurpose !== purpose || !user.otpHash || !user.otpExpiresAt) {
    throw new AuthError(400, "That verification code is invalid or expired.");
  }
  if (user.otpAttempts >= maxOtpAttempts) throw new AuthError(429, "Too many incorrect codes. Request a new code by signing in again.");
  if (user.otpExpiresAt.getTime() <= Date.now()) {
    await db.update(users).set({ otpHash: null, otpPurpose: null, otpExpiresAt: null, otpAttempts: 0 }).where(sql`${users.id} = ${user.id}::uuid`);
    throw new AuthError(400, "That verification code has expired. Request a new code by signing in again.");
  }

  const expected = Buffer.from(user.otpHash, "hex");
  const supplied = Buffer.from(otpDigest(user.id, purpose, code), "hex");
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
    await db.update(users).set({ otpAttempts: user.otpAttempts + 1 }).where(sql`${users.id} = ${user.id}::uuid`);
    throw new AuthError(400, "That verification code is invalid or expired.");
  }

  await db.update(users).set({
    emailVerifiedAt: purpose === "signup" ? new Date() : user.emailVerifiedAt,
    otpHash: null,
    otpPurpose: null,
    otpExpiresAt: null,
    otpAttempts: 0,
  }).where(sql`${users.id} = ${user.id}::uuid`);

  return safeUser({
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    accountType: user.accountType,
    role: user.role,
  });
}

export async function getSessionUser(userId: string) {
  const [user] = await db.select({
    id: users.id,
    firstName: users.firstName,
    lastName: users.lastName,
    email: users.email,
    accountType: users.accountType,
    role: users.role,
  }).from(users).where(sql`${users.id} = ${userId}::uuid`).limit(1);
  return user ? safeUser(user) : null;
}
