import type { LedgerEntryOut, LedgerKind } from "@/lib/api/types";
import { groupCode, whatsAppLink } from "@/lib/counter/share";
import { en } from "@/lib/i18n/messages/en";
import { kn } from "@/lib/i18n/messages/kn";
import { formatRupees, parseRupees, rupeesInput } from "./format";
import {
  describeLedgerEntry,
  signedRupees,
  staffBalanceSign,
} from "./ledger-text";
import { RequestIds, uuid4 } from "./request-ids";
import {
  formatArrival,
  formatCountdown,
  formatDayTime,
  formatTimeLeft,
} from "./time";

describe("formatRupees", () => {
  it.each([
    [0, "₹0"],
    [100, "₹1"],
    [5000, "₹50"],
    [5050, "₹50.50"],
    [5005, "₹50.05"],
    [99_999, "₹999.99"],
    [100_000, "₹1,000"],
    [1_234_500, "₹12,345"],
    [12_345_678, "₹1,23,456.78"],
    [1_000_000_000, "₹1,00,00,000"],
  ])("%i paise → %s", (paise, text) => {
    expect(formatRupees(paise)).toBe(text);
  });

  it("marks negative amounts with a real minus sign", () => {
    expect(formatRupees(-5000)).toBe("−₹50");
  });
});

describe("parseRupees", () => {
  it.each([
    ["50", 5000],
    ["50.5", 5050],
    ["50.05", 5005],
    ["1,000", 100_000],
    ["₹ 1,000.25", 100_025],
    [" 20 ", 2000],
    ["0", 0],
  ])("%s → %i paise", (input, paise) => {
    expect(parseRupees(input)).toBe(paise);
  });

  it.each(["", "abc", "-5", "1.234", "1.2.3", "₹", "5e3"])(
    "rejects %j",
    (input) => {
      expect(parseRupees(input)).toBeNull();
    },
  );

  it("round-trips with rupeesInput", () => {
    for (const paise of [100, 5000, 5050, 12_345_678]) {
      expect(parseRupees(rupeesInput(paise))).toBe(paise);
    }
    expect(rupeesInput(5050)).toBe("50.50");
    expect(rupeesInput(5000)).toBe("50");
  });
});

describe("RequestIds", () => {
  let counter = 0;
  const ids = () => new RequestIds(() => `id-${++counter}`);

  it("reuses the id when the same transaction is retried", () => {
    const requestIds = ids();
    const first = requestIds.idFor({ phone: "+919876543210", amount: 5000 });
    expect(requestIds.idFor({ phone: "+919876543210", amount: 5000 })).toBe(
      first,
    );
  });

  it("gives a new id when the details change", () => {
    const requestIds = ids();
    const first = requestIds.idFor({ amount: 5000 });
    expect(requestIds.idFor({ amount: 6000 })).not.toBe(first);
  });

  it("gives a new id after the transaction went through", () => {
    const requestIds = ids();
    const first = requestIds.idFor({ amount: 5000 });
    requestIds.done();
    expect(requestIds.idFor({ amount: 5000 })).not.toBe(first);
  });

  it("makes RFC 4122 v4 UUIDs by default", () => {
    expect(uuid4()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(new RequestIds().idFor({ a: 1 })).not.toBe(
      new RequestIds().idFor({ a: 1 }),
    );
  });
});

function entry(kind: LedgerKind, extra: Partial<LedgerEntryOut> = {}) {
  return {
    id: "e1",
    kind,
    amount_paise: 5000,
    created_at: "2026-12-01T10:00:00Z",
    actor: { id: "a", full_name: "Asha", role: "admin" },
    staff: { id: "s", full_name: "Lakshmi", role: "staff" },
    staff_balance_after: 45_000,
    customer: { id: "c", full_name: "Ravi", phone_masked: "+91 ••••• •3210" },
    branch: { id: "b", code: "RAJ", name: "Raj Pharma", area: "MG Road" },
    lot_id: "l1",
    redemption_id: null,
    note: null,
    cancellable: false,
    refunded: false,
    ...extra,
  } satisfies LedgerEntryOut;
}

describe("ledger text", () => {
  it("writes a give as a sentence", () => {
    expect(describeLedgerEntry(entry("give"), en)).toBe(
      "Lakshmi gave ₹50 to Ravi at Raj Pharma",
    );
  });

  it("falls back to the masked number, then 'a customer'", () => {
    const noName = entry("redeem", {
      customer: { id: "c", full_name: null, phone_masked: "+91 ••••• •3210" },
    });
    expect(describeLedgerEntry(noName, en)).toBe(
      "+91 ••••• •3210 paid ₹50 at Raj Pharma",
    );
    expect(describeLedgerEntry(entry("issue", { customer: null }), en)).toBe(
      "Asha sent ₹50 to Lakshmi",
    );
  });

  it("fills every placeholder in other languages too", () => {
    const kinds: LedgerKind[] = [
      "issue",
      "recall",
      "give",
      "give_cancel",
      "redeem",
      "redeem_reverse",
    ];
    for (const kind of kinds) {
      expect(describeLedgerEntry(entry(kind), kn)).not.toMatch(/\{\w+\}/);
    }
  });

  it("signs amounts from the employee's balance point of view", () => {
    expect(staffBalanceSign("issue")).toBe(1);
    expect(staffBalanceSign("give_cancel")).toBe(1);
    expect(staffBalanceSign("give")).toBe(-1);
    expect(staffBalanceSign("recall")).toBe(-1);
    expect(staffBalanceSign("redeem")).toBe(0);
    expect(signedRupees(entry("issue"))).toBe("+₹50");
    expect(signedRupees(entry("give"))).toBe("−₹50");
    expect(signedRupees(entry("redeem"))).toBe("₹50");
  });
});

describe("time helpers", () => {
  it.each([
    [299, "4:59"],
    [300, "5:00"],
    [59.2, "1:00"],
    [0, "0:00"],
    [-4, "0:00"],
  ])("countdown %d s → %s", (seconds, text) => {
    expect(formatCountdown(seconds)).toBe(text);
  });

  it("says nothing once the time has passed", () => {
    const now = Date.UTC(2026, 11, 1, 12);
    expect(formatTimeLeft("2026-12-01T11:00:00Z", now, "en-IN")).toBe("");
    expect(formatTimeLeft("2026-12-01T12:30:00Z", now, "en-IN")).toContain(
      "30",
    );
  });

  it("names today and tomorrow, and dates further out", () => {
    const now = new Date(2026, 11, 1, 9, 0).getTime();
    const later = new Date(2026, 11, 1, 18, 40).toISOString();
    const tomorrow = new Date(2026, 11, 2, 18, 40).toISOString();
    const nextWeek = new Date(2026, 11, 8, 18, 40).toISOString();
    expect(formatArrival(later, now, "en-IN")).toMatch(/^today, /);
    expect(formatArrival(tomorrow, now, "en-IN")).toMatch(/^tomorrow, /);
    expect(formatArrival(nextWeek, now, "en-IN")).toBe(
      formatDayTime(nextWeek, "en-IN"),
    );
  });
});

describe("sharing an app code", () => {
  it("groups 8-character codes so they're easy to read out", () => {
    expect(groupCode("k7p2q9mx")).toBe("K7P2-Q9MX");
    expect(groupCode("K7P2-Q9MX")).toBe("K7P2-Q9MX");
    expect(groupCode("ABC123")).toBe("ABC123");
  });

  it("builds a wa.me link with the message encoded", () => {
    expect(whatsAppLink("+919876543210", "Code K7P2-Q9MX & PIN")).toBe(
      "https://wa.me/919876543210?text=Code%20K7P2-Q9MX%20%26%20PIN",
    );
  });
});
