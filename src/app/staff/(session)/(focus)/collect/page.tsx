import type { Metadata } from "next";
import { CollectScreen } from "@/components/staff/collect";

export const metadata: Metadata = { title: "Take a payment" };

export default function CollectPage() {
  return <CollectScreen />;
}
