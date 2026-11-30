"use client";

import { Button, buttonVariants, toast } from "@heroui/react";
import { Copy, MessageCircle, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Ticket } from "@/components/shared/slip";
import { fmt } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { formatIndianMobile } from "@/lib/validations/phone";
import { useI18n } from "@/providers/locale-provider";

type ShareCredentialsProps = {
  name: string;
  /** E.164, e.g. +919876543210 */
  phone: string;
  password: string;
};

/**
 * The temporary sign-in details, written out like a prescription the owner can
 * read aloud, copy, or send straight to the employee on WhatsApp.
 */
export function ShareCredentials({
  name,
  phone,
  password,
}: ShareCredentialsProps) {
  const { t } = useI18n();
  const [canShare, setCanShare] = useState(false);
  const message = fmt(t.team.share.message, {
    phone: formatIndianMobile(phone),
    password,
  });
  const whatsappHref = `https://wa.me/${phone.replace(/^\+/, "")}?text=${encodeURIComponent(message)}`;

  useEffect(() => {
    setCanShare(typeof navigator.share === "function");
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      toast.success(t.common.copied);
    } catch {
      toast.danger(t.errors.generic);
    }
  };

  const share = async () => {
    try {
      await navigator.share({ text: message });
    } catch {
      // The person closed the share sheet; nothing to do.
    }
  };

  return (
    <div className="flex flex-col gap-4 pb-2">
      <p className="text-ink-soft">{fmt(t.team.share.hint, { name })}</p>

      <Ticket
        className="animate-slip-in"
        head={
          <div className="flex flex-col gap-1">
            <span className="eyebrow">{t.team.form.phone}</span>
            <span className="font-mono text-[1.35rem] tracking-wide text-ink">
              {formatIndianMobile(phone)}
            </span>
          </div>
        }
        stub={
          <div className="flex flex-col gap-1">
            <span className="eyebrow">{t.team.form.tempPassword}</span>
            <span
              className="font-mono text-[1.5rem] font-medium tracking-wide text-ink-green select-all [overflow-wrap:anywhere]"
              aria-live="polite"
            >
              {password}
            </span>
          </div>
        }
      />

      <div className="flex flex-col gap-2">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            buttonVariants({ variant: "primary", fullWidth: true }),
            "gap-2",
          )}
        >
          <MessageCircle size={20} aria-hidden />
          WhatsApp
        </a>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1 gap-2" onPress={copy}>
            <Copy size={18} aria-hidden />
            {t.team.share.copy}
          </Button>
          {canShare ? (
            <Button
              variant="secondary"
              className="flex-1 gap-2"
              onPress={share}
            >
              <Share2 size={18} aria-hidden />
              {t.common.share}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
