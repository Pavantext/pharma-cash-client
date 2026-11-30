import type { Metadata } from "next";
import { MeScreen } from "@/components/staff/me";

export const metadata: Metadata = { title: "Me" };

export default function MePage() {
  return <MeScreen />;
}
