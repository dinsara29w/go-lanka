import { z } from "zod";

const DAY_MS = 86_400_000;

/**
 * A real calendar date (YYYY-MM-DD) that is not in the past and not absurdly far ahead.
 * The regex alone accepted "2026-02-31", "9999-99-99" and dates years ago, which then failed
 * in the database or produced a nonsense enquiry. One day of slack covers every time zone.
 */
export const travelDateSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid travel date.")
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
  }, "Choose a valid travel date.")
  .refine((value) => {
    const time = new Date(`${value}T00:00:00Z`).getTime();
    return time >= Date.now() - 2 * DAY_MS && time <= Date.now() + 3 * 365 * DAY_MS;
  }, "Choose a travel date within the next three years.");
