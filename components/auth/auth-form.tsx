"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { dataService } from "@/lib/api/service";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

type Mode = "signin" | "signup";
type Errors = Partial<Record<"name" | "email" | "password" | "form", string>>;

export function AuthForm({ mode }: { mode: Mode }) {
  const uid = useId();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const signup = mode === "signup";

  function validate(data: { name: string; email: string; password: string }): Errors {
    const next: Errors = {};
    if (signup && data.name.trim().length < 2) next.name = "Enter your name (at least 2 characters).";
    if (!/^\S+@\S+\.\S+$/.test(data.email)) next.email = "Enter an email address like name@example.com.";
    if (data.password.length < 8) next.password = "Password must be at least 8 characters.";
    return next;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    };
    const found = validate(data);
    setErrors(found);
    setNotice(null);
    if (Object.keys(found).length > 0) {
      // Focus the first invalid field by id. The error state has not re-rendered yet at this point.
      const firstKey = (["name", "email", "password"] as const).find((key) => key in found);
      if (firstKey) document.getElementById(`${uid}-${firstKey}`)?.focus();
      return;
    }
    setSubmitting(true);
    const result = signup
      ? await dataService.signUp({ name: data.name, email: data.email, password: data.password })
      : await dataService.signIn({ email: data.email, password: data.password });
    setSubmitting(false);
    if (!result.ok) {
      setErrors({ form: result.message });
      return;
    }
    setNotice(signup ? "Account created in demo mode. Nothing was saved." : "Signed in (demo mode). Nothing was sent to a server.");
    router.push("/");
  }

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Account" className="grid grid-cols-2 gap-1 rounded-full border border-border bg-chrome p-1">
        <TabLink href="/login" active={!signup}>Sign in</TabLink>
        <TabLink href="/signup" active={signup}>Create account</TabLink>
      </nav>

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5" aria-labelledby={`${uid}-heading`}>
        <h2 id={`${uid}-heading`} className="sr-only">
          {signup ? "Create account" : "Sign in"}
        </h2>

        {signup && (
          <Field id={`${uid}-name`} label="Full name" error={errors.name}>
            <Input
              id={`${uid}-name`}
              name="name"
              autoComplete="name"
              placeholder="Aarav Sharma"
              invalid={!!errors.name}
              aria-describedby={errors.name ? `${uid}-name-error` : undefined}
            />
          </Field>
        )}

        <Field id={`${uid}-email`} label="Email address" error={errors.email}>
          <Input
            id={`${uid}-email`}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            invalid={!!errors.email}
            aria-describedby={errors.email ? `${uid}-email-error` : undefined}
          />
        </Field>

        <Field id={`${uid}-password`} label="Password" error={errors.password} hint={signup ? "At least 8 characters." : undefined}>
          <div className="relative">
            <Input
              id={`${uid}-password`}
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={signup ? "new-password" : "current-password"}
              invalid={!!errors.password}
              className="pr-12"
              aria-describedby={errors.password ? `${uid}-password-error` : undefined}
            />
            <button
              type="button"
              aria-pressed={showPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-1 top-1/2 inline-flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-control text-muted hover:text-white focus-visible:outline-accent"
            >
              {showPassword ? <EyeOff className="size-[18px]" aria-hidden="true" /> : <Eye className="size-[18px]" aria-hidden="true" />}
            </button>
          </div>
        </Field>

        {errors.form && (
          <p role="alert" className="rounded-control border border-live/40 bg-live-bg/40 px-4 py-3 text-small text-live-text">
            {errors.form}
          </p>
        )}
        {notice && (
          <p role="status" className="rounded-control border border-positive/40 bg-mint-bg px-4 py-3 text-small text-mint">
            {notice}
          </p>
        )}

        <Button type="submit" size="lg" disabled={submitting} className={cn("w-full")}>
          {submitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {submitting ? "Please wait…" : signup ? "Create account" : "Sign in"}
        </Button>
      </form>

      <p className="text-center text-small text-muted">
        <Link href="/" className="font-semibold text-accent underline-offset-4 hover:underline focus-visible:outline-accent">
          Continue as guest to Match Centre
        </Link>
      </p>
      <p className="text-center text-meta text-muted">Demonstration only. Nothing you enter is sent to a server or stored.</p>
    </div>
  );
}

function TabLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-10 items-center justify-center rounded-full text-small font-semibold transition-colors focus-visible:outline-accent",
        active ? "bg-accent text-accent-ink" : "text-muted hover:text-white",
      )}
    >
      {children}
    </Link>
  );
}
