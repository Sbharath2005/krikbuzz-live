import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthShell headline="Real-time cricket intelligence, built for fans." sub="Follow ball-by-ball commentary, lock over predictions before the run-up, and climb the live matchday leaderboard.">
      <AuthForm mode="signin" />
    </AuthShell>
  );
}
