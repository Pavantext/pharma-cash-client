"use client";

import { Button, Spinner, toast } from "@heroui/react";
import { Copy, MessageCircle } from "lucide-react";
import { BottomSheet } from "@/components/shared/bottom-sheet";
import { FormAlert } from "@/components/shared/feedback";
import { primaryLinkClass } from "@/components/staff/home/link-styles";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import type { ActivationCodeOut } from "@/lib/api/types";
import { groupCode, whatsAppLink } from "@/lib/counter/share";
import { fmt } from "@/lib/i18n";
import { formatDayTime } from "@/lib/money/time";
import { cn } from "@/lib/utils";
import { formatIndianMobile } from "@/lib/validations/phone";
import { useI18n } from "@/providers/locale-provider";

type AppCodeSheetProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  phone: string;
  name: string;
  result: ActivationCodeOut | undefined;
  isPending: boolean;
  error: unknown;
  onRetry: () => void;
};

/** One-time code a customer types into the app to set up their wallet (when WhatsApp is off). */
export function AppCodeSheet({
  isOpen,
  onOpenChange,
  phone,
  name,
  result,
  isPending,
  error,
  onRetry,
}: AppCodeSheetProps) {
  const { t, intlLocale } = useI18n();
  const toErrorText = useErrorMessage();
  const code = result ? groupCode(result.code) : "";
  const message = fmt(t.counter.appCodeMessage, {
    code,
    phone: formatIndianMobile(phone),
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(t.common.copied);
    } catch {
      // Clipboard can be blocked; the code is on screen to read out.
    }
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={fmt(t.counter.appCodeTitle, { name })}
      description={t.counter.appCodeHint}
    >
      <div className="flex flex-col gap-4 pb-2">
        {isPending ? (
          <div className="grid min-h-32 place-items-center" aria-busy="true">
            <Spinner />
          </div>
        ) : null}
        {error && !isPending ? (
          <>
            <FormAlert>{toErrorText(error)}</FormAlert>
            <Button variant="secondary" onPress={onRetry}>
              {t.common.retry}
            </Button>
          </>
        ) : null}
        {result && !isPending ? (
          <>
            <div className="rounded-2xl border-2 border-dashed border-rule bg-paper px-4 py-5 text-center">
              <p
                className="font-mono text-[2.2rem] font-semibold tracking-[0.18em] text-ink"
                aria-live="polite"
              >
                {code}
              </p>
              <p className="mt-1 text-[0.9rem] text-muted">
                {fmt(t.counter.appCodeValid, {
                  date: formatDayTime(result.expires_at, intlLocale),
                })}
              </p>
            </div>
            <a
              href={whatsAppLink(phone, message)}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(primaryLinkClass, "w-full")}
            >
              <MessageCircle size={20} aria-hidden="true" />
              {t.counter.sendOnWhatsApp}
            </a>
            <Button variant="secondary" fullWidth onPress={() => void copy()}>
              <Copy size={18} aria-hidden="true" />
              {t.common.copy}
            </Button>
          </>
        ) : null}
      </div>
    </BottomSheet>
  );
}
