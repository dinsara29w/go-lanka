import type { Metadata } from "next";

import { LegalPage } from "@/components/site/legal-page";
import { termsOfUse } from "@/content/legal";

export const metadata: Metadata = {
  title: "Terms and conditions",
  description:
    "The terms for using the Go Lanka website, the AI tour builder, quotations and bookings.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return <LegalPage doc={termsOfUse} />;
}
