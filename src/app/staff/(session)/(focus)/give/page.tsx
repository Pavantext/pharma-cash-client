import type { Metadata } from "next";
import { GiveScreen } from "@/components/staff/give";

export const metadata: Metadata = { title: "Give PharmaCash" };

export default function GivePage() {
  return <GiveScreen />;
}
