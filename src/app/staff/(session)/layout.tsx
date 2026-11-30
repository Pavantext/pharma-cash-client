import type { ReactNode } from "react";
import { StaffSessionGate } from "@/components/staff/session-gate";

export default function SessionLayout({ children }: { children: ReactNode }) {
  return <StaffSessionGate>{children}</StaffSessionGate>;
}
