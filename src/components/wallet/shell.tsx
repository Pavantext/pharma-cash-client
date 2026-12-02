"use client";

import {
  type LucideIcon,
  QrCode,
  UserRound,
  WalletMinimal,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/shared/brand-mark";
import { CUSTOMER_ROUTES } from "@/lib/customer/routing";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/locale-provider";

type NavItem = { href: string; label: string; icon: LucideIcon };

/** Customer wallet chrome: brand on top, Wallet / Pay / Me tabs at the bottom. */
export function CustomerShell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const items: NavItem[] = [
    { href: CUSTOMER_ROUTES.home, label: t.nav.wallet, icon: WalletMinimal },
    { href: CUSTOMER_ROUTES.pay, label: t.nav.pay, icon: QrCode },
    { href: CUSTOMER_ROUTES.me, label: t.nav.me, icon: UserRound },
  ];

  return (
    <div className="min-h-dvh">
      <main className="mx-auto flex w-full max-w-md flex-col px-5 pt-[calc(env(safe-area-inset-top,0px)+1rem)] pb-[calc(env(safe-area-inset-bottom,0px)+7.5rem)]">
        <div className="mb-4 flex items-center py-1">
          <Link href={CUSTOMER_ROUTES.home} aria-label={t.nav.wallet}>
            <BrandMark size={30} />
          </Link>
        </div>
        {children}
      </main>
      <nav
        aria-label={t.app.name}
        className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)]"
      >
        <ul className="flex w-full max-w-md items-stretch gap-1 rounded-full border border-border bg-slip/95 p-1.5 shadow-[0_10px_30px_-12px_rgba(16,36,29,0.35)] backdrop-blur-md">
          {items.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <li key={item.href} className="min-w-0 flex-1">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "tap flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-full px-2 text-[0.8rem] font-semibold",
                    active
                      ? "bg-ink-green text-slip shadow-[0_6px_14px_-8px_rgba(14,75,59,0.9)]"
                      : "text-ink-soft hover:bg-paper-deep/60",
                  )}
                >
                  <Icon
                    size={21}
                    strokeWidth={active ? 2.4 : 2}
                    aria-hidden="true"
                  />
                  <span className="max-w-full truncate leading-tight">
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
