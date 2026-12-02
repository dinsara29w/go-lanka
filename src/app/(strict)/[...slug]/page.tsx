import { notFound } from "next/navigation";

/**
 * Any address that matches no page lands here, so the 404 is drawn inside the normal site
 * layout (header, footer, working scripts) instead of a bare page. Still answers with HTTP 404.
 */
export default function UnknownPage(): never {
  notFound();
}
