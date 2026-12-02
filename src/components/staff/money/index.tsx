"use client";

import { PageHeader } from "@/components/shared/page-header";
import { AdminOnly } from "@/components/staff/admin-only";
import { useI18n } from "@/providers/locale-provider";
import { LedgerSection } from "./ledger-section";
import { RulesSection } from "./rules-section";
import { StaffBalancesSection } from "./staff-balances-section";
import { SummarySection } from "./summary-section";

/** Owner's money tab: totals, staff balances, every movement, and the rules. */
export function MoneyScreen() {
  const { t } = useI18n();
  return (
    <AdminOnly>
      <div className="flex flex-col gap-8">
        <PageHeader title={t.money.title} subtitle={t.money.subtitle} />
        <SummarySection />
        <StaffBalancesSection />
        <LedgerSection />
        <RulesSection />
      </div>
    </AdminOnly>
  );
}
