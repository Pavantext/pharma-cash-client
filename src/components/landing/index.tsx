"use client";

import {
  ArrowRight,
  type LucideIcon,
  Store,
  WalletMinimal,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandMark, BrandSeal } from "@/components/shared/brand-mark";
import { LanguageSwitch } from "@/components/shared/language-switch";
import { PaperScreen, Watermark } from "@/components/shared/paper-screen";
import {
  type AppMode,
  homeForMode,
  readMode,
  rememberMode,
} from "@/lib/customer/routing";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/locale-provider";

/**
 * "/" — who is this device for? Customers go to their wallet, staff to the counter.
 * The answer is remembered, so the installed app opens straight in next time.
 */
export function LandingScreen() {
  const { t } = useI18n();
  const router = useRouter();
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    const saved = readMode();
    if (saved) router.replace(homeForMode(saved));
    else setAsking(true);
  }, [router]);

  if (!asking) return <PaperScreen />;

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <Watermark />
      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-5">
        <div className="flex justify-end pt-4 [&_button]:min-h-9 [&_button]:px-3 [&_button]:text-[0.85rem]">
          <LanguageSwitch />
        </div>
        <header className="mt-6 animate-rise">
          <BrandMark size={40} />
          <p className="eyebrow mt-7">{t.landing.eyebrow}</p>
          <h1 className="font-display mt-2 text-[2.6rem] leading-[1.02] text-ink text-balance">
            {t.landing.title}
          </h1>
          <p className="mt-3 text-muted text-pretty">{t.landing.subtitle}</p>
        </header>
        <div className="mt-8 flex flex-col gap-4">
          <ChoiceTicket
            mode="customer"
            icon={WalletMinimal}
            title={t.landing.customer}
            hint={t.landing.customerHint}
            delay={60}
          />
          <ChoiceTicket
            mode="staff"
            icon={Store}
            title={t.landing.staff}
            hint={t.landing.staffHint}
            delay={140}
          />
        </div>
        <footer className="mt-auto flex items-center justify-center gap-2 py-8 text-[0.88rem] text-ink-soft">
          <BrandSeal size={18} />
          <span className="font-display">{t.app.tagline}</span>
        </footer>
      </div>
    </div>
  );
}

function ChoiceTicket({
  mode,
  icon: Icon,
  title,
  hint,
  delay,
}: {
  mode: AppMode;
  icon: LucideIcon;
  title: string;
  hint: string;
  delay: number;
}) {
  const customer = mode === "customer";
  return (
    <Link
      href={homeForMode(mode)}
      onClick={() => rememberMode(mode)}
      className="tap ticket block animate-slip-in rounded-[1.25rem]"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="ticket-head flex items-center gap-4 px-5 pt-5 pb-4">
        <span
          className={cn(
            "grid size-14 shrink-0 place-items-center rounded-full",
            customer
              ? "bg-seal-tint text-seal"
              : "bg-ink-green-tint text-ink-green",
          )}
        >
          <Icon size={28} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[1.55rem] leading-tight text-ink">
            {title}
          </span>
          <span className="mt-1 block text-[0.95rem] text-muted text-pretty">
            {hint}
          </span>
        </span>
      </div>
      <div className="ticket-stub flex items-center justify-end px-5 pt-3 pb-3 font-semibold text-ink-green">
        <ArrowRight size={22} aria-hidden="true" />
      </div>
    </Link>
  );
}
