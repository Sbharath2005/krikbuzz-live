/* Primary navigation data. Plain data only, so it can be imported by server and client components. */
export const primaryNav = [
  { label: "Home", href: "/" },
  { label: "Live Matches", href: "/matches" },
  { label: "Predictions", href: "/predictions" },
  { label: "Leaderboard", href: "/leaderboard" },
] as const;

export function isActivePath(href: string, pathname: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
