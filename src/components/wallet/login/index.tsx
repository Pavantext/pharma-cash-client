"use client";

import { Button } from "@heroui/react";
import { KeyRound, MessageCircle, Ticket as TicketIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { BrandMark, BrandSeal } from "@/components/shared/brand-mark";
import { ScreenMessage } from "@/components/shared/feedback";
import { LanguageSwitch } from "@/components/shared/language-switch";
import { PaperScreen, Watermark } from "@/components/shared/paper-screen";
import { Perforation, Slip } from "@/components/shared/slip";
import {
  useCustomerConfig,
  useCustomerSession,
} from "@/hooks/customer/use-customer";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import {
  CUSTOMER_ROUTES,
  rememberMode,
  safeWalletRedirect,
} from "@/lib/customer/routing";
import { STAFF_ROUTES } from "@/lib/staff/routing";
import { useI18n } from "@/providers/locale-provider";
import { ActivateWallet } from "./activate-wallet";
import { OtpSignIn } from "./otp-sign-in";
import { PinSignIn } from "./pin-sign-in";

type Way = "otp" | "activate" | "pin";

export function CustomerLoginScreen() {
  return (
    <Suspense fallback={<PaperScreen />}>
      <LoginContent />
    </Suspense>
  );
}

function LoginContent() {
  const { t } = useI18n();
  const toErrorText = useErrorMessage();
  const router = useRouter();
  const redirect = useSearchParams().get("redirect");
  const { me, isLoading } = useCustomerSession();
  const config = useCustomerConfig();
  const [chosen, setChosen] = useState<Way | null>(null);

  // Signed in (now or already): open the wallet.
  useEffect(() => {
    if (me) {
      rememberMode("customer");
      router.replace(safeWalletRedirect(redirect) ?? CUSTOMER_ROUTES.home);
    }
  }, [me, redirect, router]);

  if (isLoading || me || config.isPending) return <PaperScreen />;
  if (config.error || !config.data) {
    return (
      <ScreenMessage
        title={t.errors.generic}
        body={toErrorText(config.error)}
        onRetry={() => void config.refetch()}
        retryLabel={t.common.retry}
      />
    );
  }

  const {
    channels,
    otp_length: otpLength,
    pin_length: pinLength,
  } = config.data;
  const offered: Way[] = [
    ...(channels.includes("whatsapp") ? (["otp"] as const) : []),
    ...(channels.includes("activation_code") ? (["activate"] as const) : []),
    "pin",
  ];
  const way =
    chosen && offered.includes(chosen) ? chosen : (offered[0] ?? "pin");
  const others = offered.filter((option) => option !== way);
  const otherLabel: Record<Way, { label: string; icon: typeof KeyRound }> = {
    otp: { label: t.wallet.sendCode, icon: MessageCircle },
    activate: { label: t.wallet.haveCode, icon: TicketIcon },
    pin: { label: t.wallet.pinSignIn, icon: KeyRound },
  };

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <Watermark />
      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-5">
        <div className="flex justify-end pt-4 [&_button]:min-h-9 [&_button]:px-3 [&_button]:text-[0.85rem]">
          <LanguageSwitch />
        </div>
        <header className="mt-6 animate-rise">
          <BrandMark size={40} />
          <p className="eyebrow mt-7">{t.wallet.signInEyebrow}</p>
          <h1 className="font-display mt-2 text-[2.5rem] leading-[1.04] text-ink text-balance">
            {t.wallet.signInTitle}
          </h1>
          <p className="mt-3 text-muted text-pretty">
            {t.wallet.signInSubtitle}
          </p>
        </header>

        <div
          className="mt-7 animate-slip-in"
          style={{ animationDelay: "80ms" }}
        >
          <Slip className="ruled relative overflow-hidden p-5 [background-position:0_14px] sm:p-6">
            {way === "otp" ? (
              <OtpSignIn otpLength={otpLength} />
            ) : way === "activate" ? (
              <ActivateWallet pinLength={pinLength} />
            ) : (
              <PinSignIn pinLength={pinLength} />
            )}
          </Slip>
          <Perforation className="mx-5 mt-1" />
        </div>

        {others.length > 0 ? (
          <section className="mt-6" aria-labelledby="other-ways">
            <h2 id="other-ways" className="eyebrow mb-2 px-1">
              {t.wallet.otherWays}
            </h2>
            <div className="flex flex-col gap-2">
              {others.map((option) => {
                const { label, icon: Icon } = otherLabel[option];
                return (
                  <Button
                    key={option}
                    variant="secondary"
                    fullWidth
                    className="min-h-12 justify-start"
                    onPress={() => setChosen(option)}
                  >
                    <Icon size={18} aria-hidden="true" />
                    {label}
                  </Button>
                );
              })}
            </div>
          </section>
        ) : null}

        <footer className="mt-auto flex flex-col items-center gap-3 py-8 text-[0.9rem] text-ink-soft">
          <Link
            href={STAFF_ROUTES.login}
            onClick={() => rememberMode("staff")}
            className="tap inline-flex min-h-11 items-center rounded-full px-3 font-semibold text-ink-green"
          >
            {t.wallet.staffLink}
          </Link>
          <span className="flex items-center gap-2">
            <BrandSeal size={18} />
            <span className="font-display">{t.app.tagline}</span>
          </span>
        </footer>
      </div>
    </div>
  );
}
