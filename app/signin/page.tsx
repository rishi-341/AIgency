import type { Metadata } from "next";
import AuthPage from "../components/auth-page";

export const metadata: Metadata = { title: "Sign in | AIgency" };

export default function SigninPage() {
  return <AuthPage mode="signin" />;
}
