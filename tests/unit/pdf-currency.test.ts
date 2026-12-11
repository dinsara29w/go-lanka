import { writeFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { generateItineraryPdf, safeText } from "@/server/ai/pdf";
import { formatConvertedPrice } from "@/lib/currency";
import { computeQuote, type TourBuilderRates } from "@/server/ai/pricing";

const rates: TourBuilderRates = {
  adminWhatsAppNumber: "0771950840",
  tierRatesLkr: { economy: 8000, star: 15000, luxury: 30000 },
  roomOnlyPercent: 0,
  halfBoardPercent: 20,
  fullBoardPercent: 40,
  childRatePercent: 50,
  vehicles: [],
};
const fx = { usd: 300, eur: 325, gbp: 380, fetchedAt: new Date() };

const breakdown = computeQuote({
  package: null,
  rates,
  budget: "star",
  board: "bed_breakfast",
  days: 3,
  nights: 2,
  adults: 2,
  children: 0,
  mode: "driver",
  distanceKm: 300,
  vehicle: null,
});
const quiz = {
  locations: ["colombo"],
  budget: "star" as const,
  board: "bed_breakfast" as const,
  selfDrive: false,
  days: 3,
  nights: 2,
  adults: 2,
  children: 0,
  travelMonth: 3,
};
const itinerary = {
  title: "Trip",
  summary: "Summary",
  selected_package_slug: null,
  days: [1, 2, 3].map((day) => ({
    day,
    title: `Day ${day}`,
    destination_slug: "colombo",
    activities: [],
    overnight: "To be confirmed by the team",
    notes: "",
    travel_km: 100,
  })),
};

async function build(currency: "LKR" | "EUR" | "USD" | "GBP", withRates = true) {
  return generateItineraryPdf({
    quiz,
    itinerary,
    breakdown,
    totalLkr: breakdown.totalLkr,
    reference: "GL-CURRENCY1",
    destinations: [],
    currency,
    rates: withRates ? fx : null,
  });
}

describe("PDF currency", () => {
  it(
    "builds in every currency, and stays valid with no exchange rate",
    { timeout: 60_000 },
    async () => {
      for (const currency of ["LKR", "EUR", "USD", "GBP"] as const) {
        const pdf = await build(currency);
        expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
        // Set PDF_OUT=/some/dir to keep the files and look at them.
        if (process.env.PDF_OUT) writeFileSync(`${process.env.PDF_OUT}/${currency}.pdf`, pdf);
      }
      expect((await build("EUR", false)).subarray(0, 4).toString()).toBe("%PDF");
    },
  );
});

describe("PDF text and currency symbols", () => {
  it("keeps every currency symbol instead of turning it into a question mark", () => {
    for (const currency of ["LKR", "USD", "EUR", "GBP"] as const) {
      const price = formatConvertedPrice(60_000, currency, fx) ?? "";
      expect(safeText(price), currency).toBe(price);
      expect(safeText(price)).not.toContain("?");
    }
  });
});
