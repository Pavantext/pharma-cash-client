import type { Metadata } from "next";
import { ChangePasswordScreen } from "@/components/staff/change-password";

export const metadata: Metadata = { title: "Password" };

export default function ChangePasswordPage() {
  return <ChangePasswordScreen />;
}
