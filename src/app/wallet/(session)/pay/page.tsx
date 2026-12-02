import type { Metadata } from "next";
import { PayScreen } from "@/components/wallet/pay";

export const metadata: Metadata = { title: "Pay at the counter" };

export default function WalletPayPage() {
  return <PayScreen />;
}
