/** Go Lanka's WhatsApp line (0771950840), used until a number is set in admin settings. */
export const DEFAULT_WHATSAPP_NUMBER = "94771950840";

export function buildWhatsAppUrl(number: string, message: string): string | null {
  const normalized = number.replace(/[^\d]/g, "");
  if (!normalized) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
