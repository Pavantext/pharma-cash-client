import { allRulesPass, passwordRules } from "./password";
import { formatIndianMobile, normalizeIndianMobile } from "./phone";

describe("normalizeIndianMobile (mirrors the server)", () => {
  it.each([
    "9876543210",
    "09876543210",
    "919876543210",
    "+919876543210",
    "+91 98765 43210",
    " 98765-43210 ",
    "(+91) 98765 43210",
  ])("accepts %s", (raw) => {
    expect(normalizeIndianMobile(raw)).toBe("+919876543210");
  });

  it.each([
    "",
    "12345",
    "5876543210",
    "98765432101",
    "+14155550123",
    "98765abcde",
    "+91 5876543210",
  ])("rejects %s", (raw) => {
    expect(normalizeIndianMobile(raw)).toBeNull();
  });
});

describe("formatIndianMobile", () => {
  it("groups the digits", () => {
    expect(formatIndianMobile("+919876543210")).toBe("+91 98765 43210");
  });
  it("leaves anything unexpected alone", () => {
    expect(formatIndianMobile("12345")).toBe("12345");
  });
});

describe("passwordRules (mirrors the server policy)", () => {
  const phone = "+919876543210";
  const failing = (password: string, extra = {}) =>
    passwordRules(password, { phone, ...extra })
      .filter((rule) => !rule.ok)
      .map((rule) => rule.id);

  it("accepts a reasonable password", () => {
    expect(failing("Mayura@2026")).toEqual([]);
    expect(allRulesPass(passwordRules("Mayura@2026", { phone }))).toBe(true);
  });

  it.each([
    ["short1", "length"],
    ["12345678", "notDigits"],
    [" padded-pass ", "noSpaces"],
    ["pass9876543210", "noPhone"],
    ["x".repeat(129), "length"],
  ])("rejects %s for %s", (password, rule) => {
    expect(failing(password)).toContain(rule);
  });

  it("checks the confirmation and the current password when given", () => {
    expect(failing("Brand-new-1", { confirm: "Brand-new-2" })).toEqual([
      "matches",
    ]);
    expect(failing("Same-pass-1", { current: "Same-pass-1" })).toEqual([
      "different",
    ]);
    expect(
      failing("Brand-new-1", { confirm: "Brand-new-1", current: "Old-1x" }),
    ).toEqual([]);
  });

  it("treats an empty password as failing every rule", () => {
    expect(allRulesPass(passwordRules("", { phone }))).toBe(false);
  });
});
