import type { Metadata } from "next";
import { CustomerLoginScreen } from "@/components/wallet/login";

export const metadata: Metadata = { title: "Sign in to your wallet" };

export default function WalletLoginPage() {
  return <CustomerLoginScreen />;
}
