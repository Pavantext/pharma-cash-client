import type { Metadata } from "next";
import { Suspense } from "react";
import { MemberDetailScreen } from "@/components/staff/team/detail";

export const metadata: Metadata = { title: "Team member" };

export default function MemberDetailPage() {
  return (
    <Suspense>
      <MemberDetailScreen />
    </Suspense>
  );
}
