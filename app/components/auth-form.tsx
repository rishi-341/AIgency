"use client";

import { useState, type FormEvent } from "react";

type AuthMode = "signup" | "signin";

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const [phase, setPhase] = useState(mode === "signup" ? 1 : 1);
  const [notice, setNotice] = useState("");
  const [accountType, setAccountType] = useState("Individual");

  function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    if (mode === "signup" && phase === 1) {
      const data = new FormData(event.currentTarget);
      if (data.get("password") !== data.get("confirmPassword")) {
        setNotice("Those passwords don’t match yet.");
        return;
      }
    }
    if (mode === "signup" && phase < 3) {
      setPhase((current) => current + 1);
      return;
    }
    if (mode === "signin" && phase === 1) {
      setPhase(2);
      return;
    }
    setNotice("Frontend preview only. Authentication and OTP verification are not connected yet.");
  }

  return (
    <form className="auth-form" onSubmit={advance}>
      <div className="auth-progress" aria-label={`Step ${phase} of ${mode === "signup" ? 3 : 2}`}>
        {Array.from({ length: mode === "signup" ? 3 : 2 }, (_, index) => <span key={index} className={phase >= index + 1 ? "is-current" : ""} />)}
        <small>{mode === "signup" ? `STEP ${phase} OF 3` : phase === 1 ? "YOUR ACCOUNT" : "EMAIL VERIFICATION"}</small>
      </div>

      {mode === "signup" && phase === 1 && <div className="auth-fields">
        <div className="auth-name-row"><label>First name<input name="firstName" autoComplete="given-name" placeholder="First name" required /></label><label>Last name<input name="lastName" autoComplete="family-name" placeholder="Last name" required /></label></div>
        <label>Email<input type="email" name="email" autoComplete="email" placeholder="you@example.com" required /></label>
        <label>Password<input type="password" name="password" autoComplete="new-password" placeholder="At least 8 characters" minLength={8} required /></label>
        <label>Confirm password<input type="password" name="confirmPassword" autoComplete="new-password" placeholder="Enter your password again" minLength={8} required /></label>
      </div>}

      {mode === "signup" && phase === 2 && <fieldset className="account-type-field"><legend>How will you use AIgency?</legend>
        <label className={accountType === "Individual" ? "type-choice selected" : "type-choice"}><input type="radio" name="accountType" value="Individual" checked={accountType === "Individual"} onChange={() => setAccountType("Individual")} /><span><b>Individual</b><small>For your own ideas and projects</small></span><i>✓</i></label>
        <label className={accountType === "Organization" ? "type-choice selected" : "type-choice"}><input type="radio" name="accountType" value="Organization" checked={accountType === "Organization"} onChange={() => setAccountType("Organization")} /><span><b>Organization</b><small>For a team or business</small></span><i>✓</i></label>
      </fieldset>}

      {((mode === "signup" && phase === 3) || (mode === "signin" && phase === 2)) && <div className="auth-fields otp-fields"><label>One-time password<input inputMode="numeric" autoComplete="one-time-code" name="otp" placeholder="Enter your 6-digit code" pattern="[0-9]{6}" maxLength={6} required /></label><p>Enter the verification code to continue.</p></div>}

      {mode === "signin" && phase === 1 && <div className="auth-fields"><label>Email<input type="email" name="email" autoComplete="email" placeholder="you@example.com" required /></label><label>Password<input type="password" name="password" autoComplete="current-password" placeholder="Your password" required /></label><a className="forgot-link" href="#forgot-password">Forgot password?</a></div>}

      <div className="auth-actions">
        {mode === "signup" && phase > 1 && <button className="auth-back" type="button" onClick={() => { setNotice(""); setPhase((current) => current - 1); }}>Back</button>}
        <button className="button auth-submit" type="submit">{phase === 3 || (mode === "signin" && phase === 2) ? "Verify code" : mode === "signin" ? "Continue" : "Continue"}<span>↗</span></button>
      </div>
      {notice && <p className="auth-notice" role="status">{notice}</p>}
    </form>
  );
}
