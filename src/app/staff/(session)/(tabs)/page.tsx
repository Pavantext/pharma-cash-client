import type { Metadata } from "next";
import { HomeScreen } from "@/components/staff/home";

export const metadata: Metadata = { title: "Home" };

export default function HomePage() {
  return <HomeScreen />;
}
