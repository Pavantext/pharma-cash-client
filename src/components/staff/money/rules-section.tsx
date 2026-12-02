"use client";

import { Button, Form, Spinner, toast } from "@heroui/react";
import { type FormEvent, useState } from "react";
import { FormAlert } from "@/components/shared/feedback";
import { TextInputField } from "@/components/shared/form-fields";
import { SectionLabel } from "@/components/shared/page-header";
import { Slip } from "@/components/shared/slip";
import { useProgram, useUpdateProgram } from "@/hooks/money/use-money";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { fmt } from "@/lib/i18n";
import { parseRupees, rupeesInput } from "@/lib/money/format";
import { useI18n } from "@/providers/locale-provider";

/** The owner's rules: the most one give can be (hold and expiry are fixed). */
export function RulesSection() {
  const { t } = useI18n();
  const errorText = useErrorMessage();
  const program = useProgram();
  const update = useUpdateProgram();
  // null = untouched: show what the server has.
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string>();

  const saved = program.data?.max_give_paise;
  const value =
    draft ?? (saved === null || saved === undefined ? "" : rupeesInput(saved));

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (update.isPending) return;
    const trimmed = value.trim();
    const paise = trimmed === "" ? null : parseRupees(trimmed);
    if (trimmed !== "" && (paise === null || paise < 100)) {
      setError(t.validation.amount);
      return;
    }
    setError(undefined);
    update.mutate(paise, {
      onSuccess: () => {
        setDraft(null);
        toast.success(t.money.rulesSaved);
      },
    });
  };

  return (
    <section aria-labelledby="rules-title">
      <SectionLabel>
        <span id="rules-title">{t.money.rulesTitle}</span>
      </SectionLabel>
      <Slip className="p-5">
        {program.error ? (
          <FormAlert>{errorText(program.error)}</FormAlert>
        ) : (
          <Form
            onSubmit={onSubmit}
            validationBehavior="aria"
            className="flex flex-col gap-4"
          >
            <TextInputField
              label={t.money.maxPerGive}
              hint={t.money.maxPerGiveHint}
              value={value}
              onChange={(next) => {
                setDraft(next);
                if (error) setError(undefined);
              }}
              error={error}
              inputMode="decimal"
              placeholder="₹"
              maxLength={10}
              isDisabled={!program.data}
              mono
            />
            {update.error ? (
              <FormAlert>{errorText(update.error)}</FormAlert>
            ) : null}
            <Button
              type="submit"
              variant="primary"
              className="min-h-12 self-start px-8"
              isDisabled={update.isPending || draft === null}
            >
              {update.isPending ? <Spinner size="sm" color="current" /> : null}
              {update.isPending ? t.common.saving : t.common.save}
            </Button>
            {program.data ? (
              <ul className="flex flex-col gap-1 border-t border-rule pt-4 text-[0.92rem] text-ink-soft">
                <li>
                  {fmt(t.money.holdRule, { hours: program.data.hold_hours })}
                </li>
                <li>
                  {fmt(t.money.expiryRule, { days: program.data.expiry_days })}
                </li>
              </ul>
            ) : null}
          </Form>
        )}
      </Slip>
    </section>
  );
}
