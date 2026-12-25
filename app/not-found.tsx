import Link from "next/link";
import type { Metadata } from "next";
import { buttonVariants } from "@/components/ui/button";
import { SearchX } from "lucide-react";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-12 sm:px-6">
      <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-border-strong bg-surface px-6 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-elevated text-muted">
          <SearchX aria-hidden="true" className="size-6" />
        </span>
        <h1 className="text-h2 font-bold">We couldn’t find that page</h1>
        <p className="max-w-sm text-small text-muted">The match or page you’re looking for doesn’t exist, or it has moved.</p>
        <Link href="/" className={buttonVariants({ size: "md" }) + " mt-2"}>
          Back to home
        </Link>
      </div>
    </div>
  );
}
