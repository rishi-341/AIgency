"use client";

import Link from "next/link";
import AuthForm from "./auth-form";

export default function AuthPage({ mode }: { mode: "signup" | "signin" }) {
  const isSignup = mode === "signup";
  return <main className="auth-page">
    <div className="auth-glow auth-glow-one"/><div className="auth-glow auth-glow-two"/>
    <header className="auth-header wrap"><Link className="wordmark" href="/"><span className="brand-mark" aria-hidden="true"><i/><i/><i/><i/></span><span>ai<span className="wordmark-orange">gency</span></span></Link><Link className="auth-home-link" href="/">← Back to home</Link></header>
    <section className="auth-layout">
      <div className="auth-aside"><span className="eyebrow"><span className="live-dot"/> YOUR ON-DEMAND EXPERT TEAM</span><h1>{isSignup ? <>Good ideas<br/>start <em>here.</em></> : <>Good to<br/>see you <em>again.</em></>}</h1><p>{isSignup ? "Bring your next idea to a team that knows how to move it forward." : "Pick up where your best thinking left off."}</p><div className="auth-aside-note"><span>✳</span> Thoughtful by design. Useful by default.</div></div>
      <div className="auth-panel"><div className="auth-panel-head"><span className="auth-kicker">{isSignup ? "MAKE ROOM FOR WHAT’S NEXT" : "YOUR TEAM IS RIGHT HERE"}</span><h2>{isSignup ? "Create your account" : "Welcome back"}</h2><p>{isSignup ? "A few details and you’re on your way." : "Sign in to continue the conversation."}</p></div><AuthForm mode={mode}/><div className="auth-switch">{isSignup ? "Already have an account?" : "New to AIgency?"} <Link href={isSignup ? "/signin" : "/signup"}>{isSignup ? "Sign in" : "Create account"} <span>↗</span></Link></div></div>
    </section>
    <footer className="auth-footer"><span>© 2025 AGENCY. MADE FOR WHAT’S NEXT.</span><span>THOUGHTFUL BY DESIGN <b>✳</b></span></footer>
  </main>;
}
