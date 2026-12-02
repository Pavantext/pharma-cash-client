import type { Metadata } from "next";
import { WalletHomeScreen } from "@/components/wallet/home";

export const metadata: Metadata = { title: "My wallet" };

export default function WalletPage() {
  return <WalletHomeScreen />;
}
