/** "ABCD2345" → "ABCD-2345" so it's easy to read out; other shapes pass through. */
export function groupCode(code: string): string {
  const clean = code.replace(/[\s-]/g, "").toUpperCase();
  return clean.length === 8 ? `${clean.slice(0, 4)}-${clean.slice(4)}` : code;
}

/** WhatsApp chat link with a prefilled message: "+919876543210" → https://wa.me/919876543210?text=… */
export function whatsAppLink(e164Phone: string, message: string): string {
  const digits = e164Phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
