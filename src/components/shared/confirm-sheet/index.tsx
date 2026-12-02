"use client";

import { Button, Spinner } from "@heroui/react";
import type { ReactNode } from "react";
import { BottomSheet } from "@/components/shared/bottom-sheet";
import { useI18n } from "@/providers/locale-provider";

type ConfirmSheetProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  title: ReactNode;
  body: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  isPending?: boolean;
  tone?: "danger" | "primary";
};

export function ConfirmSheet({
  isOpen,
  onOpenChange,
  title,
  body,
  confirmLabel,
  onConfirm,
  isPending,
  tone = "danger",
}: ConfirmSheetProps) {
  const { t } = useI18n();
  return (
    <BottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={title}
      footer={
        <>
          <Button
            fullWidth
            variant={tone === "danger" ? "danger" : "primary"}
            onPress={onConfirm}
            isDisabled={isPending}
          >
            {isPending ? <Spinner size="sm" color="current" /> : null}
            {confirmLabel}
          </Button>
          <Button fullWidth variant="ghost" onPress={() => onOpenChange(false)}>
            {t.common.cancel}
          </Button>
        </>
      }
    >
      <div className="pb-2 text-ink-soft">{body}</div>
    </BottomSheet>
  );
}
