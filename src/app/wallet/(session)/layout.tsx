import type { ReactNode } from "react";
import { CustomerSessionGate } from "@/components/wallet/session-gate";
import { CustomerShell } from "@/components/wallet/shell";

export default function WalletLayout({ children }: { children: ReactNode }) {
  return (
    <CustomerSessionGate>
      <CustomerShell>{children}</CustomerShell>
    </CustomerSessionGate>
  );
}
