import Link from "next/link";
import { Suspense } from "react";
import { dataService } from "@/lib/api/service";

type FooterLink = { label: string; href: string };

function FooterShell({ links }: { links: FooterLink[] }) {
  return (
    <footer className="border-t border-border bg-chrome">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-meta text-muted">Krikbuzz Live · Every Ball. Every Moment. Every Fan.</p>
          <p className="text-meta text-muted">
            Demonstration data only. Scores, players and results shown here are sample content, not a live cricket feed.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-meta text-muted hover:text-white focus-visible:outline-accent">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}

/** Match-specific links come from the data service, so they stream in after the static shell. */
async function FeaturedFooterLinks() {
  const matchId = await dataService.getFeaturedMatchId();
  return (
    <FooterShell
      links={[
        { label: "Commentary", href: `/matches/${matchId}/commentary` },
        { label: "Fan Zone", href: `/fan-zone/${matchId}` },
        { label: "Ask Match AI", href: `/ask/${matchId}` },
        { label: "Admin", href: "/admin" },
      ]}
    />
  );
}

export function SiteFooter() {
  return (
    <Suspense fallback={<FooterShell links={[{ label: "Admin", href: "/admin" }]} />}>
      <FeaturedFooterLinks />
    </Suspense>
  );
}
