"use client";

import { ArrowLeft, ArrowRight, Store } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Slip } from "@/components/shared/slip";
import {
  primaryLinkClass,
  textLinkClass,
} from "@/components/staff/home/link-styles";
import { STAFF_ROUTES } from "@/lib/staff/routing";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/locale-provider";

/** Back link + title for the one-task counter screens. */
export function CounterFrame({
  title,
  subtitle,
  children,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-5">
      <Link
        href={STAFF_ROUTES.home}
        className={cn(textLinkClass, "-ml-2 self-start")}
      >
        <ArrowLeft size={18} aria-hidden="true" />
        {t.common.back}
      </Link>
      <PageHeader title={title} subtitle={subtitle} />
      {children}
    </div>
  );
}

/** Giving and taking payments are recorded at a branch: pick one first. */
export function NeedBranch() {
  const { t } = useI18n();
  return (
    <Slip
      variant="dashed"
      className="flex flex-col items-start gap-3 p-5 animate-slip-in"
    >
      <span className="grid size-11 place-items-center rounded-full bg-seal-tint text-seal">
        <Store size={22} aria-hidden="true" />
      </span>
      <p className="text-ink-soft text-pretty">{t.counter.needBranch}</p>
      <Link href={STAFF_ROUTES.branch} className={primaryLinkClass}>
        {t.home.chooseBranch}
        <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </Slip>
  );
}
