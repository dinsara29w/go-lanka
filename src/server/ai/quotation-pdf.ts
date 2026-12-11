import "server-only";

import { parseCurrency, type Currency } from "@/lib/currency";
import { generateItineraryPdf, type PdfQuiz } from "@/server/ai/pdf";
import type { QuoteBreakdown } from "@/server/ai/pricing";
import { getTourBuilderContext } from "@/server/ai/context";
import type { GeneratedItinerary } from "@/lib/validation/tour-builder";
import { getLatestExchangeRates } from "@/server/repositories/exchange-rates";

/**
 * Everything needed to draw a quotation again, stored with the document so the traveller can
 * download the same quotation in another currency without running the AI a second time.
 */
export type QuotationSource = {
  quiz: PdfQuiz;
  itinerary: GeneratedItinerary;
  breakdown: QuoteBreakdown;
  totalLkr: number;
  reference: string;
  packageTitle: string | null;
  whatsapp: string | null;
  currency: Currency;
};

export function parseQuotationSource(value: unknown): QuotationSource | null {
  if (!value || typeof value !== "object") return null;
  const source = value as Partial<QuotationSource>;
  const currency = parseCurrency(source.currency);
  if (!source.quiz || !source.itinerary || !source.breakdown || !source.reference || !currency) {
    return null;
  }
  return {
    quiz: source.quiz,
    itinerary: source.itinerary,
    breakdown: source.breakdown,
    totalLkr: Number(source.totalLkr ?? source.breakdown.totalLkr),
    reference: source.reference,
    packageTitle: source.packageTitle ?? null,
    whatsapp: source.whatsapp ?? null,
    currency,
  };
}

/** Draws the quotation PDF with prices in the given currency (LKR when no rate is stored). */
export async function renderQuotationPdf(
  source: QuotationSource,
  currency: Currency,
): Promise<Buffer> {
  const [context, rates] = await Promise.all([getTourBuilderContext(), getLatestExchangeRates()]);
  return generateItineraryPdf({
    quiz: source.quiz,
    itinerary: source.itinerary,
    breakdown: source.breakdown,
    totalLkr: source.totalLkr,
    reference: source.reference,
    packageTitle: source.packageTitle,
    destinations: context.destinations,
    whatsapp: source.whatsapp,
    currency,
    rates,
  });
}
