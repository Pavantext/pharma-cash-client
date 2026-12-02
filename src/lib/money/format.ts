// Money is integer paise everywhere (₹1 = 100); these helpers only touch it at the edges.

/** 12345678 → "₹1,23,456.78"; whole rupees drop ".00": 5000 → "₹50". */
export function formatRupees(paise: number): string {
  const negative = paise < 0;
  const absolute = Math.abs(Math.trunc(paise));
  const rupees = Math.floor(absolute / 100);
  const fraction = absolute % 100;
  const digits = String(rupees);
  let grouped = digits;
  if (digits.length > 3) {
    const tail = digits.slice(-3);
    let head = digits.slice(0, -3);
    const groups: string[] = [];
    while (head.length > 2) {
      groups.unshift(head.slice(-2));
      head = head.slice(0, -2);
    }
    if (head) groups.unshift(head);
    grouped = `${groups.join(",")},${tail}`;
  }
  const text = `₹${grouped}${fraction ? `.${String(fraction).padStart(2, "0")}` : ""}`;
  return negative ? `−${text}` : text;
}

/**
 * What the person typed → paise, or null if it isn't a usable amount.
 * Accepts "50", "50.5", "1,000", "₹ 1,000.25"; rejects negatives and > 2 decimals.
 */
export function parseRupees(input: string): number | null {
  const cleaned = input.replace(/[₹,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const [whole = "0", fraction = ""] = cleaned.split(".");
  const paise = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return Number.isSafeInteger(paise) ? paise : null;
}

/** 5000 → "50", 5050 → "50.50" (for prefilling an amount field). */
export function rupeesInput(paise: number): string {
  const rupees = Math.floor(paise / 100);
  const fraction = paise % 100;
  return fraction
    ? `${rupees}.${String(fraction).padStart(2, "0")}`
    : String(rupees);
}
