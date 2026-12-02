"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type ReactNode, Suspense, useEffect } from "react";
import { BrandSeal } from "@/components/shared/brand-mark";
import { ScreenMessage } from "@/components/shared/feedback";
import { useSession } from "@/hooks/auth/use-session";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { ApiClientError } from "@/lib/api/client";
import { rememberMode } from "@/lib/customer/routing";
import { STAFF_ROUTES } from "@/lib/staff/routing";
import { useI18n } from "@/providers/locale-provider";

/** Shown while we restore the session from the refresh cookie. */
export function SessionSplash() {
  return (
    <div
      aria-busy="true"
      className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-paper"
    >
      <BrandSeal size={72} className="animate-pulse" />
      <p className="font-display text-2xl text-ink">
        Pharma<span className="font-[780] text-ink-green">Cash</span>
      </p>
    </div>
  );
}

function SessionGateInner({ children }: { children: ReactNode }) {
  const { session, isLoading, error, refetch, ...state } = useSession();
  const { t } = useI18n();
  const toMessage = useErrorMessage();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // A session can also end mid-request (revoked elsewhere): the fetch then fails
  // with a 401 after the client has already cleared the cached session.
  const isSignedOut =
    state.isSignedOut ||
    (!session && error instanceof ApiClientError && error.statusCode === 401);

  const needsPasswordChange =
    session?.user.must_change_password === true &&
    pathname !== STAFF_ROUTES.changePassword;

  useEffect(() => {
    if (isSignedOut) {
      const query = searchParams.toString();
      const here = query ? `${pathname}?${query}` : pathname;
      router.replace(
        `${STAFF_ROUTES.login}?redirect=${encodeURIComponent(here)}`,
      );
    } else if (needsPasswordChange) {
      router.replace(STAFF_ROUTES.changePassword);
    }
  }, [isSignedOut, needsPasswordChange, pathname, searchParams, router]);

  // Signed-in staff: open straight into the staff app from the home screen next time.
  useEffect(() => {
    if (session) rememberMode("staff");
  }, [session]);

  if (isLoading) return <SessionSplash />;

  if (!session && error && !isSignedOut) {
    return (
      <ScreenMessage
        title={t.errors.generic}
        body={toMessage(error)}
        onRetry={() => void refetch()}
        retryLabel={t.common.retry}
      />
    );
  }

  if (!session || needsPasswordChange) return <SessionSplash />;

  return children;
}

/** Everything under /staff/(session) needs a signed-in employee. */
export function StaffSessionGate({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<SessionSplash />}>
      <SessionGateInner>{children}</SessionGateInner>
    </Suspense>
  );
}
