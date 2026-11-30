import type { Metadata } from "next";
import { BranchesScreen } from "@/components/staff/branches";

export const metadata: Metadata = { title: "Branches" };

export default function BranchesPage() {
  return <BranchesScreen />;
}
