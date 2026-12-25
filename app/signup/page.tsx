import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = { title: "Create account" };

export default function SignupPage() {
  return (
    <AuthShell headline="Join the matchday leaderboard." sub="Make your over-by-over calls, chat with fans in real time and ask the Match AI about any delivery.">
      <AuthForm mode="signup" />
    </AuthShell>
  );
}
