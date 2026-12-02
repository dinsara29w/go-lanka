import { SiteShell } from "@/components/layout/site-shell";

export const dynamic = "force-dynamic";

/**
 * Same frame as the site, but with no loading screen. Pages in this group (unknown addresses and
 * package details) can therefore answer with a real HTTP 404 instead of a soft 200.
 */
export default function StrictLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
