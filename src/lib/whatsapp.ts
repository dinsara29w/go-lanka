/** Go Lanka's WhatsApp line (0771950840), used until a number is set in admin settings. */
export const DEFAULT_WHATSAPP_NUMBER = "94771950840";

/**
 * Digits-only international form that WhatsApp needs (country code, no "+", no leading zeros).
 * Numbers typed the local Sri Lankan way ("077 195 0840") are given the 94 country code; without
 * it wa.me opens a chat with a number that does not exist.
 */
export function toWhatsAppDigits(value: string): string | null {
  const trimmed = value.trim();
  let digits = trimmed.replace(/[^\d]/g, "");
  if (!digits) return null;
  if (trimmed.startsWith("+")) return digits;
  if (digits.startsWith("00")) return digits.slice(2) || null;
  if (digits.startsWith("0")) digits = `94${digits.slice(1)}`;
  return digits;
}

export function buildWhatsAppUrl(number: string, message: string): string | null {
  const normalized = toWhatsAppDigits(number);
  if (!normalized) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
