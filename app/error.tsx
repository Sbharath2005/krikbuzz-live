"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/state-panels";

export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Logged to the console only. No user data or secrets are included.
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-12 sm:px-6">
      <ErrorState
        headingAs="h1"
        title="Something went wrong"
        description="This screen couldn’t load. Try again, or go back to the home page. If the problem continues, refresh the browser."
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={() => reset()}>
              <RotateCcw className="size-4" aria-hidden="true" /> Try again
            </Button>
            <Link href="/" className={buttonVariants({ variant: "secondary" })}>
              Go to home
            </Link>
          </div>
        }
      />
    </div>
  );
}
