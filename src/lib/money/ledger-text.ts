import type { LedgerEntryOut, LedgerKind } from "@/lib/api/types";
import { fmt, type Messages } from "@/lib/i18n";
import { formatRupees } from "./format";

/** "Lakshmi gave ₹50 to Ravi at Raj Pharma", in the current language. */
export function describeLedgerEntry(
  entry: LedgerEntryOut,
  t: Messages,
): string {
  const customer = entry.customer
    ? (entry.customer.full_name ?? entry.customer.phone_masked)
    : t.ledger.someone;
  return fmt(t.ledger[entry.kind], {
    actor: entry.actor.full_name,
    staff: entry.staff?.full_name ?? entry.actor.full_name,
    customer,
    branch: entry.branch?.name ?? "",
    amount: formatRupees(entry.amount_paise),
  });
}

/**
 * How an entry moves the employee's own balance: +1 in (sent to them, a give undone),
 * -1 out (given away, taken back), 0 for customer payments (they don't touch it).
 */
export function staffBalanceSign(kind: LedgerKind): 1 | -1 | 0 {
  if (kind === "issue" || kind === "give_cancel") return 1;
  if (kind === "give" || kind === "recall") return -1;
  return 0;
}

/** "+₹500" / "−₹50" / "₹30" for a staff balance list. */
export function signedRupees(entry: LedgerEntryOut): string {
  const sign = staffBalanceSign(entry.kind);
  const amount = formatRupees(entry.amount_paise);
  if (sign === 1) return `+${amount}`;
  if (sign === -1) return `−${amount}`;
  return amount;
}
