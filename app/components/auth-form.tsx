"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type AuthMode = "signup" | "signin";
type FormValues = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  accountType: "Organization" | "Individual";
  otp: string;
};

const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000").replace(/\/$/, "");

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [phase, setPhase] = useState(1);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const [otpPurpose, setOtpPurpose] = useState<"signup" | "signin">(mode);
  const [values, setValues] = useState<FormValues>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    accountType: "Individual",
    otp: "",
  });

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || complete) return;
    setNotice("");

    if (mode === "signup" && phase === 1) {
      if (values.password !== values.confirmPassword) {
        setNotice("Those passwords don’t match yet.");
        return;
      }
      if (!/[A-Za-z]/.test(values.password) || !/[0-9]/.test(values.password)) {
        setNotice("Use at least 8 characters, including a letter and a number.");
        return;
      }
    }

    if (mode === "signup" && phase === 1) {
      setPhase((current) => current + 1);
      return;
    }

    setBusy(true);
    try {
      const isOtpStep = mode === "signup" ? phase === 3 : phase === 2;
      const endpoint = isOtpStep ? "/api/auth/verify-otp" : mode === "signup" ? "/api/auth/signup" : "/api/auth/signin";
      const body = isOtpStep
        ? { email: values.email, code: values.otp, purpose: otpPurpose }
        : mode === "signup"
          ? values
          : { email: values.email, password: values.password };
      const response = await fetch(`${apiBase}${endpoint}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json().catch(() => ({})) as { error?: string; data?: { purpose?: "signup" | "signin" } };
      if (!response.ok) throw new Error(result.error || "The request could not be completed.");

      if (isOtpStep) {
        setComplete(true);
        router.replace("/dashboard");
      } else {
        setOtpPurpose(result.data?.purpose ?? (mode === "signup" ? "signup" : "signin"));
        setPhase(mode === "signup" ? 3 : 2);
        setNotice(`A verification code was sent to ${values.email}.`);
      }
    } catch (error) {
      setNotice(error instanceof TypeError
        ? "Can’t reach the authentication API. Start the backend server on port 4000 and retry."
        : error instanceof Error ? error.message : "The request could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={advance}>
      <div className="auth-progress" aria-label={`Step ${phase} of ${mode === "signup" ? 3 : 2}`}>
        {Array.from({ length: mode === "signup" ? 3 : 2 }, (_, index) => <span key={index} className={phase >= index + 1 ? "is-current" : ""} />)}
        <small>{mode === "signup" ? `STEP ${phase} OF 3` : phase === 1 ? "YOUR ACCOUNT" : "OTP SKIPPED FOR NOW"}</small>
      </div>

      {mode === "signup" && phase === 1 && <div className="auth-fields">
        <div className="auth-name-row">
          <label>First name<input name="firstName" autoComplete="given-name" placeholder="First name" value={values.firstName} onChange={(event) => update("firstName", event.target.value)} required /></label>
          <label>Last name<input name="lastName" autoComplete="family-name" placeholder="Last name" value={values.lastName} onChange={(event) => update("lastName", event.target.value)} required /></label>
        </div>
        <label>Email<input type="email" name="email" autoComplete="email" placeholder="you@example.com" value={values.email} onChange={(event) => update("email", event.target.value)} required /></label>
        <label>Password<input type="password" name="password" autoComplete="new-password" placeholder="At least 8 characters" minLength={8} maxLength={128} value={values.password} onChange={(event) => update("password", event.target.value)} required /></label>
        <label>Confirm password<input type="password" name="confirmPassword" autoComplete="new-password" placeholder="Enter your password again" minLength={8} maxLength={128} value={values.confirmPassword} onChange={(event) => update("confirmPassword", event.target.value)} required /></label>
      </div>}

      {mode === "signup" && phase === 2 && <fieldset className="account-type-field"><legend>How will you use AIgency?</legend>
        <label className={values.accountType === "Individual" ? "type-choice selected" : "type-choice"}>
          <input type="radio" name="accountType" value="Individual" checked={values.accountType === "Individual"} onChange={() => update("accountType", "Individual")} />
          <span><b>Individual</b><small>For your own ideas and projects</small></span><i>✓</i>
        </label>
        <label className={values.accountType === "Organization" ? "type-choice selected" : "type-choice"}>
          <input type="radio" name="accountType" value="Organization" checked={values.accountType === "Organization"} onChange={() => update("accountType", "Organization")} />
          <span><b>Organization</b><small>For a team or business</small></span><i>✓</i>
        </label>
      </fieldset>}

      {((mode === "signup" && phase === 3) || (mode === "signin" && phase === 2)) && <div className="auth-fields otp-fields">
        <label>One-time password<input inputMode="numeric" autoComplete="one-time-code" name="otp" placeholder="Enter your 6-digit code" pattern="[0-9]{6}" maxLength={6} value={values.otp} onChange={(event) => update("otp", event.target.value)} required /></label>
        <p>Check your email for the 6-digit code. It expires after 10 minutes.</p>
      </div>}

      {mode === "signin" && phase === 1 && <div className="auth-fields">
        <label>Email<input type="email" name="email" autoComplete="email" placeholder="you@example.com" value={values.email} onChange={(event) => update("email", event.target.value)} required /></label>
        <label>Password<input type="password" name="password" autoComplete="current-password" placeholder="Your password" value={values.password} onChange={(event) => update("password", event.target.value)} required /></label>
        <a className="forgot-link" href="#forgot-password">Forgot password?</a>
      </div>}

      <div className="auth-actions">
        {mode === "signup" && phase > 1 && <button className="auth-back" type="button" disabled={busy || complete} onClick={() => { setNotice(""); setPhase((current) => current - 1); }}>Back</button>}
        <button className="button auth-submit" type="submit" disabled={busy || complete}>
          {busy ? "Please wait…" : complete ? "Verified" : mode === "signup" && phase === 2 ? "Send verification code" : mode === "signup" && phase === 3 ? "Verify & create account" : mode === "signin" && phase === 2 ? "Verify & sign in" : "Continue"}
          {!busy && !complete && <span>↗</span>}
        </button>
      </div>
      {((mode === "signup" && phase === 3) || (mode === "signin" && phase === 2)) && <button className="auth-resend" type="button" disabled={busy} onClick={async () => {
        setBusy(true);
        setNotice("");
        try {
          const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/signin";
          const body = mode === "signup" ? values : { email: values.email, password: values.password };
          const response = await fetch(`${apiBase}${endpoint}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
          const result = await response.json().catch(() => ({})) as { error?: string; data?: { purpose?: "signup" | "signin" } };
          if (!response.ok) throw new Error(result.error || "Could not resend the code.");
          setOtpPurpose(result.data?.purpose ?? (mode === "signup" ? "signup" : "signin"));
          setNotice(`A new verification code was sent to ${values.email}.`);
        } catch (error) {
          setNotice(error instanceof TypeError
            ? "Can’t reach the authentication API. Start the backend server on port 4000 and retry."
            : error instanceof Error ? error.message : "Could not resend the code.");
        } finally {
          setBusy(false);
        }
      }}>Resend code</button>}
      {notice && <p className={`auth-notice${complete ? " auth-notice-success" : ""}`} role="status" aria-live="polite">{notice}</p>}
    </form>
  );
}
