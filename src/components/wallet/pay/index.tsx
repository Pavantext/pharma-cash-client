"use client";

import { Button, Skeleton, toast } from "@heroui/react";
import { useEffect, useRef } from "react";
import QRCode from "react-qr-code";
import { EmptyState, FormAlert } from "@/components/shared/feedback";
import { PageHeader } from "@/components/shared/page-header";
import {
  useCustomerSession,
  useQrToken,
  useSignedInCustomer,
} from "@/hooks/customer/use-customer";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { useNow } from "@/hooks/shared/use-money-helpers";
import { useWakeLock } from "@/hooks/shared/use-wake-lock";
import { fmt } from "@/lib/i18n";
import { formatRupees } from "@/lib/money/format";
import { useI18n } from "@/providers/locale-provider";

const BALANCE_POLL_MS = 8_000;

/** Seconds until the next QR, as a draining ring. */
function CountdownRing({
  seconds,
  total,
  label,
}: {
  seconds: number;
  total: number;
  label: string;
}) {
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const fraction = total > 0 ? Math.min(1, seconds / total) : 0;
  return (
    <div className="flex items-center gap-3 text-ink-soft">
      <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="var(--rule)"
          strokeWidth="4"
        />
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="var(--ink-green)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fraction)}
          transform="rotate(-90 24 24)"
          className="transition-[stroke-dashoffset] duration-1000 ease-linear"
        />
        <text
          x="24"
          y="28.5"
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fill="var(--ink)"
        >
          {seconds}
        </text>
      </svg>
      <span className="text-[0.95rem] tabular-nums">{label}</span>
    </div>
  );
}

/** Big QR for the pharmacist to scan. Refreshes itself; the screen stays awake. */
export function PayScreen() {
  const { t } = useI18n();
  const toErrorText = useErrorMessage();
  const { wallet } = useSignedInCustomer();
  const { refetch: refetchWallet } = useCustomerSession();
  const available = wallet.available_paise;
  const canPay = available > 0;
  const qr = useQrToken(canPay);
  const now = useNow(1000, qr.isSuccess);
  const { refetch: refetchQr } = qr;

  useWakeLock(canPay);

  // A payment at the counter lowers the balance: keep it fresh while the QR is up.
  useEffect(() => {
    if (!canPay) return;
    const id = window.setInterval(() => void refetchWallet(), BALANCE_POLL_MS);
    return () => window.clearInterval(id);
  }, [canPay, refetchWallet]);

  // When it drops, the code was used: say so and show a fresh one.
  const previous = useRef(available);
  useEffect(() => {
    const paid = previous.current - available;
    previous.current = available;
    if (paid > 0) {
      toast.success(fmt(t.wallet.paidNow, { amount: formatRupees(paid) }));
      if (available > 0) void refetchQr();
    }
  }, [available, refetchQr, t]);

  const refreshIn = qr.data?.refresh_in ?? 60;
  const refreshAt = qr.data ? qr.dataUpdatedAt + refreshIn * 1000 : null;
  const secondsLeft = refreshAt
    ? Math.max(0, Math.ceil((refreshAt - now) / 1000))
    : 0;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t.wallet.payTitle} subtitle={t.wallet.payHint} />
      {!canPay ? (
        <EmptyState title={t.wallet.nothingToPay} hint={t.wallet.emptyHint} />
      ) : (
        <>
          <div className="mx-auto w-full max-w-[22rem] rounded-[1.5rem] bg-white p-6 shadow-[0_18px_40px_-20px_rgba(16,36,29,0.45)] animate-slip-in">
            {qr.data ? (
              <QRCode
                value={qr.data.qr_token}
                level="M"
                bgColor="#ffffff"
                fgColor="#000000"
                title={t.wallet.payTitle}
                style={{ display: "block", width: "100%", height: "auto" }}
                viewBox="0 0 256 256"
                size={256}
              />
            ) : (
              <Skeleton className="aspect-square w-full rounded-xl" />
            )}
          </div>
          {qr.error ? (
            <div className="flex flex-col gap-3">
              <FormAlert>{toErrorText(qr.error)}</FormAlert>
              <Button variant="secondary" onPress={() => void refetchQr()}>
                {t.common.retry}
              </Button>
            </div>
          ) : (
            <div className="flex justify-center">
              <CountdownRing
                seconds={secondsLeft}
                total={refreshIn}
                label={fmt(t.wallet.newCodeIn, { seconds: secondsLeft })}
              />
            </div>
          )}
          <p className="text-center font-display text-[1.6rem] text-ink">
            {fmt(t.wallet.available, { amount: formatRupees(available) })}
          </p>
        </>
      )}
    </div>
  );
}
