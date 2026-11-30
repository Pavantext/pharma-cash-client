"use client";

import { Drawer } from "@heroui/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BottomSheetProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
};

/** Mobile-first bottom sheet (drag down to dismiss), centered and narrow on desktop. */
export function BottomSheet({
  isOpen,
  onOpenChange,
  title,
  description,
  children,
  footer,
  className,
}: BottomSheetProps) {
  return (
    <Drawer isOpen={isOpen} onOpenChange={onOpenChange}>
      <Drawer.Backdrop>
        <Drawer.Content placement="bottom">
          <Drawer.Dialog
            className={cn(
              "mx-auto max-h-[92dvh] w-full max-w-xl rounded-t-[1.75rem] bg-slip",
              className,
            )}
          >
            <Drawer.Handle />
            <Drawer.Header className="px-5 pt-1">
              <Drawer.Heading className="font-display text-[1.6rem] leading-tight text-ink">
                {title}
              </Drawer.Heading>
              {description ? (
                <p className="mt-1 text-[0.95rem] text-muted">{description}</p>
              ) : null}
            </Drawer.Header>
            <Drawer.Body className="px-5">{children}</Drawer.Body>
            {footer ? (
              <Drawer.Footer className="safe-bottom flex-col gap-2 px-5 pt-3">
                {footer}
              </Drawer.Footer>
            ) : (
              <div className="safe-bottom" />
            )}
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}
