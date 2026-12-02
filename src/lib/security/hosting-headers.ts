const GOOGLE_GSI = "https://accounts.google.com/gsi";

type Header = { key: string; value: string };

function apiOrigin(apiUrl: string | undefined): string | null {
  if (!apiUrl) return null;
  try {
    return new URL(apiUrl).origin;
  } catch {
    return null;
  }
}

export function contentSecurityPolicy(options: {
  apiUrl?: string;
  isDev: boolean;
}): string {
  const { isDev } = options;
  const api = apiOrigin(options.apiUrl);
  const connect = [
    "'self'",
    api,
    `${GOOGLE_GSI}/`,
    isDev ? "ws:" : null,
    isDev ? "wss:" : null,
  ].filter(Boolean);

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    // Next.js inlines bootstrap scripts; 'unsafe-eval' is only needed by the dev server.
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} ${GOOGLE_GSI}/client`,
    `style-src 'self' 'unsafe-inline' ${GOOGLE_GSI}/style`,
    "font-src 'self' data:",
    "img-src 'self' data: blob: https://lh3.googleusercontent.com",
    `frame-src ${GOOGLE_GSI}/`,
    // qr-scanner runs its decoder in a worker created from a blob: URL.
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    `connect-src ${connect.join(" ")}`,
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

export function securityHeaders(
  options: { apiUrl?: string; isDev?: boolean } = {},
): Header[] {
  const isDev = options.isDev ?? process.env.NODE_ENV !== "production";
  const apiUrl = options.apiUrl ?? process.env.NEXT_PUBLIC_API_URL;
  const headers: Header[] = [
    {
      key: "Content-Security-Policy",
      value: contentSecurityPolicy({ apiUrl, isDev }),
    },
    // Google Identity Services opens popups that must be able to talk back.
    { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    // Camera only for our own pages (staff scan the customer's payment QR).
    {
      key: "Permissions-Policy",
      value:
        "camera=(self), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
    },
  ];
  if (!isDev) {
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=31536000; includeSubDomains",
    });
  }
  return headers;
}
