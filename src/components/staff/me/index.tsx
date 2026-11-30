"use client";

import { Button, Chip, Spinner } from "@heroui/react";
import {
  Check,
  Download,
  KeyRound,
  LogOut,
  MonitorSmartphone,
  Share,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmSheet } from "@/components/shared/confirm-sheet";
import { LanguageSwitch } from "@/components/shared/language-switch";
import { SectionLabel } from "@/components/shared/page-header";
import { Ticket } from "@/components/shared/slip";
import { StaffAvatar } from "@/components/shared/staff-avatar";
import { useLogout, useLogoutEverywhere } from "@/hooks/auth/use-logout";
import { useSession } from "@/hooks/auth/use-session";
import { usePwaInstall } from "@/hooks/shared/use-pwa-install";
import type { User } from "@/lib/api/types";
import { STAFF_ROUTES } from "@/lib/staff/routing";
import { cn } from "@/lib/utils";
import { formatIndianMobile } from "@/lib/validations/phone";
import { useI18n } from "@/providers/locale-provider";
import { MenuGroup, MenuRow } from "./menu-row";

export function MeScreen() {
  const { t } = useI18n();
  // Not useStaffSession: signing out clears the session while this screen is
  // still mounted, so tolerate a null session for that last render.
  const { session } = useSession();
  const router = useRouter();
  const logout = useLogout();
  const logoutEverywhere = useLogoutEverywhere();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!session) return null;
  const { user } = session;

  const goToLogin = () => router.replace(STAFF_ROUTES.login);

  return (
    <div className="flex flex-col gap-7">
      <StaffCard user={user} />

      <section>
        <SectionLabel>{t.me.preferences}</SectionLabel>
        <div className="flex flex-col gap-3">
          <div className="slip flex flex-col gap-3 rounded-[1.25rem] p-5">
            <span className="font-semibold text-ink-soft">
              {t.language.label}
            </span>
            <LanguageSwitch fullWidth />
          </div>
          <InstallRow />
        </div>
      </section>

      <section>
        <SectionLabel>{t.me.security}</SectionLabel>
        <MenuGroup>
          {user.has_password ? (
            <MenuRow
              href={STAFF_ROUTES.changePassword}
              icon={<KeyRound size={20} />}
              title={t.me.changePassword}
            />
          ) : null}
          <MenuRow
            onPress={() => setConfirmOpen(true)}
            icon={<MonitorSmartphone size={20} />}
            title={t.me.signOutAll}
            tone="danger"
          />
        </MenuGroup>
      </section>

      <Button
        fullWidth
        variant="danger-soft"
        isDisabled={logout.isPending}
        onPress={() => logout.mutate(undefined, { onSettled: goToLogin })}
      >
        {logout.isPending ? (
          <Spinner size="sm" color="current" />
        ) : (
          <LogOut size={18} />
        )}
        {t.me.signOut}
      </Button>

      <ConfirmSheet
        isOpen={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t.me.signOutAll}
        body={t.me.signOutAllConfirm}
        confirmLabel={t.me.signOutAll}
        isPending={logoutEverywhere.isPending}
        onConfirm={() =>
          logoutEverywhere.mutate(undefined, { onSettled: goToLogin })
        }
      />
    </div>
  );
}

/** The employee's ID card. */
function StaffCard({ user }: { user: User }) {
  const { t } = useI18n();
  const isAdmin = user.role === "admin";
  return (
    <Ticket
      className="animate-slip-in"
      head={
        <>
          <p className="eyebrow">{t.me.card}</p>
          <div className="mt-4 flex items-center gap-4">
            <StaffAvatar id={user.id} name={user.full_name} size="lg" />
            <div className="min-w-0">
              <h1 className="font-display text-[1.85rem] leading-tight text-ink text-balance">
                {user.full_name}
              </h1>
              <Chip
                size="sm"
                variant="soft"
                className={cn(
                  "mt-2 font-semibold",
                  isAdmin
                    ? "bg-seal-tint text-seal"
                    : "bg-ink-green-tint text-ink-green",
                )}
              >
                {t.roles[user.role]}
              </Chip>
            </div>
          </div>
        </>
      }
      stub={
        <dl className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <dt className="sr-only">{t.login.phone}</dt>
            <dd className="font-mono text-[1.05rem] tracking-wide text-ink">
              {formatIndianMobile(user.phone)}
            </dd>
            <dd>
              <Chip
                size="sm"
                variant="soft"
                className={cn(
                  "font-semibold",
                  user.google_linked
                    ? "bg-leaf-tint text-leaf"
                    : "bg-paper-deep text-muted",
                )}
              >
                {user.google_linked ? (
                  <Check size={14} strokeWidth={3} aria-hidden />
                ) : null}
                {user.google_linked ? t.me.google : t.me.googleNot}
              </Chip>
            </dd>
          </div>
          {user.email ? (
            <div>
              <dt className="sr-only">{t.team.form.email}</dt>
              <dd className="break-all text-ink-soft">{user.email}</dd>
            </div>
          ) : null}
          <div>
            <dt className="eyebrow mb-2">{t.me.worksAt}</dt>
            <dd className="flex flex-wrap gap-2">
              {isAdmin ? (
                <BranchTag>{t.me.allBranches}</BranchTag>
              ) : (
                user.branches.map((branch) => (
                  <BranchTag key={branch.id}>{branch.name}</BranchTag>
                ))
              )}
            </dd>
          </div>
        </dl>
      }
    />
  );
}

function BranchTag({ children }: { children: string }) {
  return (
    <span className="inline-flex min-h-8 items-center rounded-full border-[1.5px] border-rule px-3 text-[0.9rem] font-semibold text-ink-soft">
      {children}
    </span>
  );
}

/** "Install on this phone": a real prompt on Android, instructions on iOS. */
function InstallRow() {
  const { t } = useI18n();
  const { state, install } = usePwaInstall();

  if (state === "prompt") {
    return (
      <MenuGroup>
        <MenuRow
          onPress={() => void install()}
          icon={<Download size={20} />}
          title={t.me.install}
          hint={t.me.installHint}
        />
      </MenuGroup>
    );
  }
  if (state === "ios") {
    return (
      <div className="slip flex items-start gap-4 rounded-[1.25rem] p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink-green-tint text-ink-green">
          <Share size={20} />
        </span>
        <div>
          <p className="font-semibold text-ink">{t.me.install}</p>
          <p className="mt-0.5 text-[0.9rem] text-muted text-pretty">
            {t.me.installIos}
          </p>
        </div>
      </div>
    );
  }
  return null;
}
