"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Radio, X } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { isActivePath, primaryNav } from "@/lib/navigation";
import { cn } from "@/lib/utils";

/** Interactive header: active-route state and a mobile menu. Wrapped in Suspense by the layout. */
export function AppHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu when the route changes (adjusting state during render, per React guidance).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-chrome/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
        <Brand />
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {primaryNav.map((item) => {
              const current = isActivePath(item.href, pathname);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "inline-flex h-10 items-center rounded-full px-4 text-small font-semibold transition-colors focus-visible:outline-accent",
                      current ? "bg-accent text-accent-ink" : "text-muted hover:text-white",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <UserChip />
          <Link href="/login" className={cn(buttonVariants({ variant: "secondary", size: "md" }), "hidden sm:inline-flex")}>
            Sign in
          </Link>
          <button
            type="button"
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-control border border-border-strong bg-elevated text-white hover:bg-elevated-hover lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Primary mobile" className="border-t border-border bg-chrome lg:hidden">
          <ul className="mx-auto flex max-w-[1280px] flex-col gap-1 p-4">
            {primaryNav.map((item) => {
              const current = isActivePath(item.href, pathname);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "flex h-12 items-center rounded-control px-4 text-body font-semibold",
                      current ? "bg-accent-tint text-accent-soft" : "text-white hover:bg-elevated",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="mt-2 sm:hidden">
              <Link href="/login" className={cn(buttonVariants({ variant: "secondary" }), "w-full")}>
                Sign in
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

/** Static, server-renderable header used as the Suspense fallback and during prerender. No active state. */
export function AppHeaderFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-chrome/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
        <Brand />
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex h-10 items-center rounded-full px-4 text-small font-semibold text-muted hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <UserChip />
          <Link href="/login" className={cn(buttonVariants({ variant: "secondary", size: "md" }), "hidden sm:inline-flex")}>
            Sign in
          </Link>
        </div>
      </div>
    </header>
  );
}

function Brand() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2 rounded-control focus-visible:outline-accent">
      <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-control bg-accent text-accent-ink">
        <Radio className="size-[18px]" />
      </span>
      <span className="text-h3 font-semibold tracking-[-0.01em]">
        Krikbuzz <span className="text-meta font-semibold uppercase tracking-[0.06em] text-accent">Live</span>
      </span>
    </Link>
  );
}

function UserChip() {
  return (
    <div className="hidden items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-4 md:flex">
      <Avatar initials="AS" size="sm" tone="you" />
      <span className="text-meta font-semibold">Aarav S.</span>
      <span className="font-mono text-meta font-medium text-accent">#14</span>
    </div>
  );
}
