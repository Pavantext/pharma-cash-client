import type { Metadata } from "next";
import { Suspense } from "react";
import { BranchPickerScreen } from "@/components/staff/branch-picker";

export const metadata: Metadata = { title: "Today's branch" };

export default function BranchPage() {
  return (
    <Suspense>
      <BranchPickerScreen />
    </Suspense>
  );
}
