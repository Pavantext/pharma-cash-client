import type { Metadata } from "next";
import { StaffWalletScreen } from "@/components/staff/wallet";

export const metadata: Metadata = { title: "My balance" };

export default function StaffWalletPage() {
  return <StaffWalletScreen />;
}
