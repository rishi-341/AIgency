import { z } from "zod";

const safeText = z.string()
  .transform((value) => value.normalize("NFKC").trim())
  .refine((value) => !/[<>]/.test(value), "HTML markup is not allowed.")
  .refine((value) => !/[\u0000-\u001f\u007f]/.test(value), "Control characters are not allowed.");

const personName = safeText
  .pipe(z.string().min(1).max(100).regex(/^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u, "Enter a valid name."));

const email = safeText
  .pipe(z.email().max(254))
  .transform((value) => value.toLowerCase());

const password = z.string()
  .min(8, "Password must be at least 8 characters.")
  .max(128, "Password must be 128 characters or fewer.")
  .regex(/[A-Za-z]/, "Password must contain a letter.")
  .regex(/[0-9]/, "Password must contain a number.");

const optionalOtp = z.union([
  z.literal(""),
  z.string().regex(/^\d{6}$/, "OTP must be 6 digits when provided."),
]).optional();

export const signupSchema = z.object({
  firstName: personName,
  lastName: personName,
  email,
  password,
  confirmPassword: z.string().min(1, "Confirm your password."),
  accountType: z.enum(["Organization", "Individual"]),
  otp: optionalOtp,
}).strict().refine((value) => value.password === value.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match.",
});

export const signinSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password.").max(128),
}).strict();

export const verifyOtpSchema = z.object({
  email,
  code: z.string().regex(/^\d{6}$/, "Enter the 6-digit verification code."),
  purpose: z.enum(["signup", "signin"]),
}).strict();

export type SignupInput = z.infer<typeof signupSchema>;
export type SigninInput = z.infer<typeof signinSchema>;

export function safeParseSignup(body: unknown) {
  return signupSchema.safeParse(body);
}

export function safeParseSignin(body: unknown) {
  return signinSchema.safeParse(body);
}

export function safeParseOtp(body: unknown) {
  return verifyOtpSchema.safeParse(body);
}
