import { describe, expect, it } from "vitest";

import { mainPlaces } from "@/content/places";
import { planRoute } from "@/server/ai/route-plan";
import { skeletonItinerary, validateOutput } from "@/server/ai/tour-builder";
import type { TourBuilderContext } from "@/server/ai/context";

const destinations = mainPlaces.map((place) => ({
  name: place.name,
  slug: place.slug,
  region: place.region,
  description: place.blurb,
  bestSeason: null,
  highlights: ["Sights"],
  lat: place.lat,
  lng: place.lng,
  heroImage: null,
}));
const context: TourBuilderContext = { destinations, packages: [], activities: [] };
const quiz = {
  locations: ["nuwara-eliya", "anuradhapura", "down-south"],
  budget: "star" as const,
  board: "bed_breakfast" as const,
  selfDrive: false,
  vehicleId: null,
  days: 7,
  nights: 6,
  adults: 2,
  children: 0,
  travelMonth: 3,
  turnstileToken: "t",
};
const plan = planRoute({
  locations: quiz.locations,
  days: quiz.days,
  places: destinations.map((d) => ({ slug: d.slug, name: d.name, lat: d.lat, lng: d.lng })),
});

describe("the route is enforced on the AI's answer", () => {
  it("replaces days the model put in the wrong order and fixes the distances", () => {
    // A messy answer: Nuwara Eliya, Anuradhapura, down south, Colombo, with made-up distances.
    const messy = [
      "colombo",
      "nuwara-eliya",
      "anuradhapura",
      "down-south",
      "down-south",
      "colombo",
      "colombo",
    ];
    const result = validateOutput(
      {
        title: "Mess",
        summary: "Mess",
        selected_package_slug: null,
        days: messy.map((slug, index) => ({
          day: index + 1,
          title: `Day ${index + 1}`,
          destination_slug: slug,
          activities: [],
          overnight: "TBC",
          notes: "x",
          travel_km: 999,
        })),
      },
      quiz,
      context,
      plan,
    );
    const route = result.itinerary.days.map((day) => day.destination_slug);
    expect(route).toEqual(plan.days.map((day) => day.slug));
    expect(route[0]).toBe("colombo");
    expect(route.at(-1)).toBe("colombo");
    expect(result.itinerary.days.map((day) => day.travel_km)).toEqual(
      plan.days.map((day) => day.travelKm),
    );
  });

  it("keeps the model's text when it followed the route", () => {
    const result = validateOutput(
      {
        title: "Good",
        summary: "Good",
        selected_package_slug: null,
        days: plan.days.map((day) => ({
          day: day.day,
          title: `Written for ${day.slug}`,
          destination_slug: day.slug,
          activities: [],
          overnight: "TBC",
          notes: "x",
          travel_km: 5,
        })),
      },
      quiz,
      context,
      plan,
    );
    expect(result.invalid).toBe(false);
    expect(result.itinerary.days[1]!.title).toBe(`Written for ${plan.days[1]!.slug}`);
  });

  it("can build a correct itinerary without the model", () => {
    const itinerary = skeletonItinerary(plan, context);
    expect(itinerary.days).toHaveLength(7);
    expect(itinerary.days[0]!.destination_slug).toBe("colombo");
    expect(itinerary.days.at(-1)!.destination_slug).toBe("colombo");
  });
});
