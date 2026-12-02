import { contentSecurityPolicy, securityHeaders } from "./hosting-headers";

const get = (headers: { key: string; value: string }[], key: string) =>
  headers.find((h) => h.key === key)?.value;

describe("security headers", () => {
  it("allows the API origin and Google sign-in, nothing else", () => {
    const csp = contentSecurityPolicy({
      apiUrl: "https://api.pharmacash.in/api/v1",
      isDev: false,
    });
    expect(csp).toContain("connect-src 'self' https://api.pharmacash.in ");
    expect(csp).toContain("https://accounts.google.com/gsi/client");
    expect(csp).toContain("frame-src https://accounts.google.com/gsi/");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).not.toContain("ws:");
  });

  it("relaxes only what the dev server needs", () => {
    const csp = contentSecurityPolicy({
      apiUrl: "http://localhost:8000/api/v1",
      isDev: true,
    });
    expect(csp).toContain("'unsafe-eval'");
    expect(csp).toContain("http://localhost:8000");
    expect(csp).toContain("ws:");
    expect(csp).not.toContain("upgrade-insecure-requests");
  });

  it("ignores a malformed API URL", () => {
    expect(() =>
      contentSecurityPolicy({ apiUrl: "not a url", isDev: false }),
    ).not.toThrow();
  });

  it("sends HSTS only in production", () => {
    expect(
      get(securityHeaders({ isDev: false }), "Strict-Transport-Security"),
    ).toBeDefined();
    expect(
      get(securityHeaders({ isDev: true }), "Strict-Transport-Security"),
    ).toBeUndefined();
    expect(
      get(securityHeaders({ isDev: true }), "Cross-Origin-Opener-Policy"),
    ).toBe("same-origin-allow-popups");
  });

  it("lets our own pages use the camera (QR scanning) and blob workers", () => {
    const csp = contentSecurityPolicy({ isDev: false });
    expect(csp).toContain("worker-src 'self' blob:");
    const policy = get(securityHeaders({ isDev: false }), "Permissions-Policy");
    expect(policy).toContain("camera=(self)");
    expect(policy).toContain("microphone=()");
    expect(policy).toContain("geolocation=()");
  });
});
