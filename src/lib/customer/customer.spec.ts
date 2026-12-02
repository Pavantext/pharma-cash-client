import {
  CUSTOMER_ROUTES,
  homeForMode,
  isAppMode,
  MODE_STORAGE_KEY,
  readMode,
  rememberMode,
  safeWalletRedirect,
} from "./routing";

describe("safeWalletRedirect", () => {
  it.each([
    ["/wallet/pay", "/wallet/pay"],
    ["/wallet", "/wallet"],
    ["/wallet/me?tab=pin", "/wallet/me?tab=pin"],
  ])("keeps wallet path %s", (target, expected) => {
    expect(safeWalletRedirect(target)).toBe(expected);
  });

  it.each([
    null,
    undefined,
    "",
    "/staff",
    "https://evil.example/wallet",
    "//evil.example/wallet",
    "/wallet/login?redirect=/wallet",
  ])("refuses %j", (target) => {
    expect(safeWalletRedirect(target)).toBeNull();
  });
});

describe("app mode (who this device is for)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("knows the two modes and where each starts", () => {
    expect(isAppMode("customer")).toBe(true);
    expect(isAppMode("staff")).toBe(true);
    expect(isAppMode("admin")).toBe(false);
    expect(isAppMode(null)).toBe(false);
    expect(homeForMode("customer")).toBe(CUSTOMER_ROUTES.home);
    expect(homeForMode("staff")).toBe("/staff");
  });

  it("remembers the choice in localStorage", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
      },
    });
    expect(readMode()).toBeNull();
    rememberMode("customer");
    expect(store.get(MODE_STORAGE_KEY)).toBe("customer");
    expect(readMode()).toBe("customer");
    store.set(MODE_STORAGE_KEY, "something-else");
    expect(readMode()).toBeNull();
  });

  it("copes when storage is unavailable", () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => {
          throw new Error("blocked");
        },
        setItem: () => {
          throw new Error("blocked");
        },
      },
    });
    expect(readMode()).toBeNull();
    expect(() => rememberMode("staff")).not.toThrow();
  });
});
