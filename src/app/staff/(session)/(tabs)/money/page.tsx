import type { Metadata } from "next";
import { MoneyScreen } from "@/components/staff/money";

export const metadata: Metadata = { title: "Money" };

export default function MoneyPage() {
  return <MoneyScreen />;
}
