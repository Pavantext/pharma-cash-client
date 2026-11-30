import type { ReactNode } from "react";
import { BrandMark } from "@/components/shared/brand-mark";

/** One-task screens (set password, choose branch): no tab bar, nothing to wander off to. */
export default function FocusLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-[calc(env(safe-area-inset-top,0px)+1rem)] pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)]">
      <div className="flex items-center py-2">
        <BrandMark size={30} />
      </div>
      <main className="flex flex-1 flex-col pt-6">{children}</main>
    </div>
  );
}
