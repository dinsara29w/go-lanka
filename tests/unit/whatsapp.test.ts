import { describe, expect, it } from "vitest";

import { buildWhatsAppUrl, toWhatsAppDigits } from "@/lib/whatsapp";

describe("toWhatsAppDigits", () => {
  it("adds the Sri Lanka code to local numbers", () => {
    expect(toWhatsAppDigits("0771950840")).toBe("94771950840");
    expect(toWhatsAppDigits("077 195 0840")).toBe("94771950840");
  });

  it("keeps numbers that already have a country code", () => {
    expect(toWhatsAppDigits("+94 77 195 0840")).toBe("94771950840");
    expect(toWhatsAppDigits("94771950840")).toBe("94771950840");
    expect(toWhatsAppDigits("0044 20 7946 0958")).toBe("442079460958");
    expect(toWhatsAppDigits("+1 (415) 555-0100")).toBe("14155550100");
  });

  it("rejects empty input", () => {
    expect(toWhatsAppDigits("")).toBeNull();
    expect(toWhatsAppDigits(" - ")).toBeNull();
    expect(buildWhatsAppUrl("abc", "hi")).toBeNull();
  });
});
