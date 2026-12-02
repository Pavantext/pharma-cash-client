"use client";

import {
  House,
  IdCard,
  IndianRupee,
  type LucideIcon,
  Store,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { BrandMark } from "@/components/shared/brand-mark";
import { useStaffSession } from "@/hooks/auth/use-staff-session";
import type { Branch } from "@/lib/api/types";
import { STAFF_ROUTES } from "@/lib/staff/routing";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/locale-provider";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

function isActive(pathname: string, href: string): boolean {
  if (href === STAFF_ROUTES.home) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function useNavItems(): NavItem[] {
  const { t } = useI18n();
  const { user } = useStaffSession();
  const items: NavItem[] = [
    { href: STAFF_ROUTES.home, label: t.nav.home, icon: House },
  ];
  if (user.role === "admin") {
    items.push(
      { href: STAFF_ROUTES.team, label: t.nav.team, icon: Users },
      { href: STAFF_ROUTES.branches, label: t.nav.branches, icon: Store },
      { href: STAFF_ROUTES.money, label: t.nav.money, icon: IndianRupee },
    );
  }
  items.push({ href: STAFF_ROUTES.me, label: t.nav.me, icon: IdCard });
  return items;
}

function TabBar({ items, pathname }: { items: NavItem[]; pathname: string }) {
  const { t } = useI18n();
  // Five tabs (owners) must still fit a 360px phone: tighter padding and type.
  const crowded = items.length > 4;
  return (
    <nav
      aria-label={t.app.name}
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] lg:hidden"
    >
      <ul className="flex w-full max-w-md items-stretch gap-0.5 rounded-full border border-border bg-slip/95 p-1.5 shadow-[0_10px_30px_-12px_rgba(16,36,29,0.35)] backdrop-blur-md">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <li key={item.href} className="min-w-0 flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "tap flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-full font-semibold",
                  crowded ? "px-0.5 text-[0.7rem]" : "px-2 text-[0.78rem]",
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
  );
}

function OnDutyMini({ branch }: { branch: Branch | null }) {
  const { t } = useI18n();
  return (
    <Link
      href={STAFF_ROUTES.branch}
      className="tap slip block p-4 hover:shadow-md"
    >
      <p className="eyebrow mb-1">
        {branch ? t.home.onDutyAt : t.home.noBranch}
      </p>
      {branch ? (
        <>
          <p className="font-display text-lg leading-tight text-ink">
            {branch.name}
          </p>
          <p className="text-[0.9rem] text-muted">{branch.area}</p>
        </>
      ) : (
        <p className="font-semibold text-ink-green">{t.home.chooseBranch}</p>
      )}
    </Link>
  );
}

function Rail({ items, pathname }: { items: NavItem[]; pathname: string }) {
  const { t } = useI18n();
  const { active_branch } = useStaffSession();
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col gap-8 border-r border-border bg-paper px-5 py-8 lg:flex">
      <Link href={STAFF_ROUTES.home} aria-label={t.nav.home}>
        <BrandMark size={34} />
      </Link>
      <nav aria-label={t.app.name}>
        <ul className="flex flex-col gap-1">
          {items.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "tap flex min-h-12 items-center gap-3 rounded-full px-4 font-semibold",
                    active
                      ? "bg-ink-green text-slip"
                      : "text-ink-soft hover:bg-paper-deep/70",
                  )}
                >
                  <Icon size={20} aria-hidden="true" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-auto">
        <OnDutyMini branch={active_branch} />
      </div>
    </aside>
  );
}

/** Chrome for the main staff screens: bottom tab bar on phones, a left rail on desktop. */
export function StaffShell({ children }: { children: ReactNode }) {
  const session = useStaffSession();
  const items = useNavItems();
  const pathname = usePathname();
  const router = useRouter();

  // Counter staff always work at a branch; send them to pick one first.
  const needsBranch = session.user.role === "staff" && !session.active_branch;
  useEffect(() => {
    if (needsBranch) router.replace(STAFF_ROUTES.branch);
  }, [needsBranch, router]);

  return (
    <div className="min-h-dvh lg:pl-64">
      <Rail items={items} pathname={pathname} />
      <main className="mx-auto flex w-full max-w-2xl flex-col px-5 pt-[calc(env(safe-area-inset-top,0px)+1.25rem)] pb-[calc(env(safe-area-inset-bottom,0px)+7.5rem)] lg:pt-10 lg:pb-14">
        {needsBranch ? null : children}
      </main>
      <TabBar items={items} pathname={pathname} />
    </div>
  );
}
