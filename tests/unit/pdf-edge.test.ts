import { describe, expect, it } from "vitest";

import { generateItineraryPdf } from "@/server/ai/pdf";
import { computeQuote, type TourBuilderRates } from "@/server/ai/pricing";

const rates: TourBuilderRates = {
  adminWhatsAppNumber: "0771950840",
  tierRatesLkr: { economy: 8000, star: 15000, luxury: 30000 },
  roomOnlyPercent: -10,
  halfBoardPercent: 20,
  fullBoardPercent: 40,
  childRatePercent: 50,
  vehicles: [],
};

const slugs = [
  "colombo",
  "kandy",
  "ella",
  "sigiriya",
  "anuradhapura",
  "pinnawala",
  "nuwara-eliya",
  "down-south",
];
const destinations = slugs.map((slug, index) => ({
  name: slug,
  slug,
  region: "Region",
  description: "x ".repeat(400),
  bestSeason: "Dec–Mar",
  highlights: ["One", "Two", "Three"],
  lat: index === 3 ? null : 6 + index * 0.4,
  lng: index === 3 ? null : 79.8 + index * 0.2,
  heroImage: index % 2 ? "/places/missing-file.jpg" : null,
}));

function build(dayCount: number, text: string) {
  const days = Array.from({ length: dayCount }, (_, i) => ({
    day: i + 1,
    title: `${text} ${i + 1}`,
    destination_slug: slugs[i % slugs.length]!,
    activities: ["Culture", "Wildlife"],
    overnight: text,
    notes: text.repeat(8),
    travel_km: i % 5 === 0 ? 0 : 140,
  }));
  const itinerary = { title: text, summary: text.repeat(5), selected_package_slug: null, days };
  const quiz = {
    locations: slugs.slice(0, 10),
    budget: "luxury" as const,
    board: "full_board" as const,
    selfDrive: true,
    vehicleId: null,
    days: dayCount,
    nights: Math.max(dayCount - 1, 0),
    travelMonth: 12,
    adults: 10,
    children: 10,
    notes: text,
    turnstileToken: "t",
  };
  const breakdown = computeQuote({
    package: null,
    rates,
    budget: "luxury",
    board: "full_board",
    days: dayCount,
    nights: quiz.nights,
    adults: 10,
    children: 10,
    mode: "self_drive",
    distanceKm: days.reduce((sum, d) => sum + d.travel_km, 0),
    vehicle: null,
  });
  return { itinerary, quiz, breakdown };
}

describe("itinerary PDF edge cases", () => {
  for (const [label, dayCount, text] of [
    ["one day", 1, "Day trip"],
    ["21 days with long text", 21, "A very long title that keeps going and going for a while "],
    ["emoji and Sinhala", 7, "සිගිරිය 🌴 Café – “quotes” ’ ✓"],
  ] as const) {
    it(`builds a PDF for ${label}`, { timeout: 60_000 }, async () => {
      const { itinerary, quiz, breakdown } = build(dayCount, text);
      const pdf = await generateItineraryPdf({
        quiz,
        itinerary,
        breakdown,
        totalLkr: breakdown.totalLkr,
        reference: "GL-EDGE000001",
        packageTitle: null,
        destinations,
        adminNotes: text,
        whatsapp: "0771950840",
      });
      expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
    });
  }
});
