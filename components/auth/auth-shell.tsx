import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function AuthShell({ headline, sub, children }: { headline: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid w-full max-w-[1100px] gap-10 px-4 py-10 sm:px-6 md:py-16 lg:grid-cols-2 lg:gap-16">
      <section aria-label="About Krikbuzz Live" className="flex flex-col justify-center gap-6">
        <Badge tone="live" dot className="w-fit">Live now</Badge>
        <h1 className="text-h2 font-bold text-balance md:text-hero md:leading-[3.5rem]">{headline}</h1>
        <p className="max-w-[46ch] text-body text-muted">{sub}</p>
        <Card className="flex w-fit items-center gap-3 p-4">
          <span className="text-h2 font-bold text-accent">14,820</span>
          <span className="text-small text-muted">fans active in Fan Zone right now (demo figure)</span>
        </Card>
      </section>
      <section aria-label="Account" className="flex flex-col">
        <Card className="w-full p-6 md:p-8">{children}</Card>
      </section>
    </div>
  );
}
