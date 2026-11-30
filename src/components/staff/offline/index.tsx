"use client";

import { Button } from "@heroui/react";
import { WifiOff } from "lucide-react";
import { BrandSeal } from "@/components/shared/brand-mark";
import { Perforation, Slip } from "@/components/shared/slip";
import { useI18n } from "@/providers/locale-provider";

/** Served by the service worker when a page can't load without a connection. */
export function OfflineScreen() {
  const { t } = useI18n();
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5 py-10">
      <Slip className="flex flex-col items-center gap-4 px-6 pt-8 pb-6 text-center animate-slip-in">
        <span className="relative">
          <BrandSeal size={64} />
          <span className="absolute -right-2 -bottom-1 grid size-8 place-items-center rounded-full bg-turmeric-tint text-turmeric ring-4 ring-slip">
            <WifiOff size={16} strokeWidth={2.4} aria-hidden="true" />
          </span>
        </span>
        <h1 className="font-display text-[1.9rem] leading-tight text-ink">
          {t.offline.title}
        </h1>
        <p className="text-pretty text-muted">{t.offline.body}</p>
        <Button
          fullWidth
          variant="primary"
          className="mt-2"
          onPress={() => window.location.reload()}
        >
          {t.common.retry}
        </Button>
      </Slip>
      <Perforation className="mx-4 mt-3" />
    </main>
  );
}
