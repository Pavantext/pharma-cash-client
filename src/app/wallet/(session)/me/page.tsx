import type { Metadata } from "next";
import { WalletMeScreen } from "@/components/wallet/me";

export const metadata: Metadata = { title: "My details" };

export default function WalletMePage() {
  return <WalletMeScreen />;
}
