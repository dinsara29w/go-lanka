import { describe, expect, it } from "vitest";

import { travelDateSchema } from "@/lib/validation/travel-date";

const inDays = (days: number) =>
  new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

describe("travelDateSchema", () => {
  it("accepts real upcoming dates", () => {
    expect(travelDateSchema.safeParse(inDays(30)).success).toBe(true);
    expect(travelDateSchema.safeParse(inDays(365)).success).toBe(true);
  });

  it("rejects impossible dates", () => {
    for (const value of ["2027-02-31", "2027-13-01", "9999-99-99", "abcd-ef-gh", "", "2027-1-5"]) {
      expect(travelDateSchema.safeParse(value).success, value).toBe(false);
    }
  });

  it("rejects the past and the far future", () => {
    expect(travelDateSchema.safeParse(inDays(-30)).success).toBe(false);
    expect(travelDateSchema.safeParse(inDays(365 * 5)).success).toBe(false);
  });
});
