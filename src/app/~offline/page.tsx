import type { Metadata } from "next";
import { OfflineScreen } from "@/components/staff/offline";

export const metadata: Metadata = { title: "Offline" };

export default function OfflinePage() {
  return <OfflineScreen />;
}
