import { describe, expect, it } from "vitest";

import { mainPlaces } from "@/content/places";
import { planRoute, type RoutePlace } from "@/server/ai/route-plan";

const places: RoutePlace[] = mainPlaces.map((place) => ({
  slug: place.slug,
  name: place.name,
  lat: place.lat,
  lng: place.lng,
}));
const slugs = (plan: ReturnType<typeof planRoute>) => plan.days.map((day) => day.slug);

describe("planRoute", () => {
  it("starts and ends in Colombo and never zig-zags (the client's example)", () => {
    const plan = planRoute({
      locations: ["nuwara-eliya", "anuradhapura", "down-south"],
      days: 7,
      places,
    });
    const route = slugs(plan);
    expect(route[0]).toBe("colombo");
    expect(route.at(-1)).toBe("colombo");
    // Collapse repeats: the loop visits each place in one block.
    const stops = route.filter((slug, index) => slug !== route[index - 1]);
    expect(stops).toHaveLength(5);
    expect(new Set(stops.slice(1, -1)).size).toBe(3);
    // Anuradhapura sits at one end of the loop, down south at the other.
    expect(stops.slice(1, -1)).toEqual(
      expect.arrayContaining(["anuradhapura", "nuwara-eliya", "down-south"]),
    );
    expect(["anuradhapura", "down-south"]).toContain(stops[1]);
    expect(stops[2]).toBe("nuwara-eliya");
  });

  it("gives every day a place, numbered from 1, with distances only when the place changes", () => {
    const plan = planRoute({ locations: ["kandy", "ella"], days: 6, places });
    expect(plan.days.map((day) => day.day)).toEqual([1, 2, 3, 4, 5, 6]);
    plan.days.forEach((day, index) => {
      const before = plan.days[index - 1];
      if (!before || before.slug === day.slug) expect(day.travelKm).toBe(0);
      else expect(day.travelKm).toBeGreaterThan(0);
    });
    expect(plan.days[0]).toMatchObject({ slug: "colombo", role: "arrival" });
    expect(plan.days.at(-1)).toMatchObject({ slug: "colombo", role: "departure" });
  });

  it("drops the arrival day when days are tight but still returns to Colombo", () => {
    const plan = planRoute({ locations: ["kandy", "ella"], days: 3, places });
    expect(plan.days).toHaveLength(3);
    expect(plan.days[0]!.slug).not.toBe("colombo");
    expect(plan.days.at(-1)!.slug).toBe("colombo");
    expect(plan.skipped).toEqual([]);
  });

  it("skips the places that cannot fit, keeping the closest together", () => {
    const plan = planRoute({
      locations: ["kandy", "pinnawala", "ella", "anuradhapura"],
      days: 3,
      places,
    });
    expect(plan.days).toHaveLength(3);
    expect(plan.order).toHaveLength(2);
    expect(plan.skipped).toHaveLength(2);
    expect(plan.days.at(-1)!.slug).toBe("colombo");
  });

  it("handles one-day trips, Colombo only and Colombo picked with others", () => {
    expect(slugs(planRoute({ locations: ["colombo"], days: 1, places }))).toEqual(["colombo"]);
    expect(slugs(planRoute({ locations: ["kandy"], days: 1, places }))).toEqual(["colombo"]);
    const plan = planRoute({ locations: ["colombo", "kandy"], days: 4, places });
    expect(slugs(plan)).toEqual(["colombo", "kandy", "kandy", "colombo"]);
  });

  it("gives extra days to places, never to Colombo, on long trips", () => {
    const plan = planRoute({ locations: ["sigiriya", "kandy"], days: 21, places });
    expect(plan.days).toHaveLength(21);
    expect(plan.days.filter((day) => day.slug === "colombo")).toHaveLength(2);
  });

  it("ignores unknown places and works without coordinates", () => {
    const noCoords = places.map((place) => ({ ...place, lat: null, lng: null }));
    const plan = planRoute({ locations: ["kandy", "nowhere", "ella"], days: 5, places: noCoords });
    expect(plan.order).toEqual(["kandy", "ella"]);
    expect(plan.days.at(-1)!.slug).toBe("colombo");
    expect(plan.days.every((day) => day.travelKm === 0)).toBe(true);
  });

  it("plans ten places quickly", () => {
    const started = Date.now();
    const plan = planRoute({
      locations: places.map((place) => place.slug),
      days: 21,
      places,
    });
    expect(Date.now() - started).toBeLessThan(2000);
    expect(plan.days).toHaveLength(21);
  });
});
