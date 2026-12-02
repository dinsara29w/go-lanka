import type { Metadata } from "next";

import { LegalPage } from "@/components/site/legal-page";
import { privacyPolicy } from "@/content/legal";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "What personal information Go Lanka collects, why, who sees it and your choices, including how the AI tour builder uses your answers.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return <LegalPage doc={privacyPolicy} />;
}
