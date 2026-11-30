// Mirrors the server's normalize_indian_mobile, so the form can catch typos
// before a round trip. The server stays the source of truth.

const SEPARATORS = /[\s\-().]/g;
const INDIAN_MOBILE = /^[6-9]\d{9}$/;

export function normalizeIndianMobile(raw: string): string | null {
  let digits = raw.trim().replace(SEPARATORS, "");
  if (digits.startsWith("+")) {
    if (!digits.startsWith("+91")) return null;
    digits = digits.slice(3);
  } else if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  return INDIAN_MOBILE.test(digits) ? `+91${digits}` : null;
}

/** "+919876543210" → "+91 98765 43210" */
export function formatIndianMobile(e164: string): string {
  const local = e164.replace(/^\+91/, "");
  if (local.length !== 10) return e164;
  return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
}
