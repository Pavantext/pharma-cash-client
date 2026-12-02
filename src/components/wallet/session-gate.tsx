"use client";

import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { ScreenMessage } from "@/components/shared/feedback";
import { SessionSplash } from "@/components/staff/session-gate";
import { useCustomerSession } from "@/hooks/customer/use-customer";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { CUSTOMER_ROUTES, rememberMode } from "@/lib/customer/routing";
import { useI18n } from "@/providers/locale-provider";

/** Everything under /wallet (except sign-in) needs a signed-in customer. */
export function CustomerSessionGate({ children }: { children: ReactNode }) {
  const { me, isLoading, isSignedOut, error, refetch } = useCustomerSession();
  const { t } = useI18n();
  const toMessage = useErrorMessage();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isSignedOut) {
      router.replace(
        `${CUSTOMER_ROUTES.login}?redirect=${encodeURIComponent(pathname)}`,
      );
    }
  }, [isSignedOut, pathname, router]);

  useEffect(() => {
    if (me) rememberMode("customer");
  }, [me]);

  if (isLoading) return <SessionSplash />;

  if (!me && error && !isSignedOut) {
    return (
      <ScreenMessage
        title={t.errors.generic}
        body={toMessage(error)}
        onRetry={() => void refetch()}
        retryLabel={t.common.retry}
      />
    );
  }

  if (!me) return <SessionSplash />;
  return children;
}
