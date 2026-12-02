"use client";

import { Button, Form, Spinner } from "@heroui/react";
import { ArrowRight, KeyRound, MessageCircle, ScanLine } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { AmountPicker } from "@/components/money/amount-picker";
import { CustomerCard } from "@/components/money/customer-card";
import { StampTicket } from "@/components/money/stamp-ticket";
import { FormAlert } from "@/components/shared/feedback";
import { PhoneField } from "@/components/shared/form-fields";
import { Segmented } from "@/components/shared/segmented";
import { Slip } from "@/components/shared/slip";
import { softLinkClass } from "@/components/staff/home/link-styles";
import { useStaffSession } from "@/hooks/auth/use-staff-session";
import {
  useCustomerLookup,
  usePhoneStart,
  useQrLookup,
  useQrRedeem,
} from "@/hooks/counter/use-counter";
import { useProgram } from "@/hooks/money/use-money";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { useRequestIds } from "@/hooks/shared/use-money-helpers";
import { ApiClientError } from "@/lib/api/client";
import type {
  ConfirmChannel,
  CustomerSummary,
  PhoneRedeemStartOut,
  RedemptionOut,
} from "@/lib/api/types";
import { fmt } from "@/lib/i18n";
import { formatRupees } from "@/lib/money/format";
import { STAFF_ROUTES } from "@/lib/staff/routing";
import { cn, haptic } from "@/lib/utils";
import { normalizeIndianMobile } from "@/lib/validations/phone";
import { useI18n } from "@/providers/locale-provider";
import { CounterFrame, NeedBranch } from "../counter/frame";
import { PhoneConfirm } from "./phone-confirm";
import { QrScannerPanel } from "./qr-scanner-panel";

const PRESETS = [1000, 2000, 5000, 10000, 20000];
const QR_PREFIX = "PC1.";
const QR_RESCAN_CODES = new Set(["qr_expired", "qr_used", "qr_invalid"]);

type Source = { kind: "qr"; token: string } | { kind: "phone"; phone: string };
type Payer = { source: Source; customer: CustomerSummary };
type Mode = "scan" | "phone";

export function CollectScreen() {
  const { t } = useI18n();
  const { active_branch } = useStaffSession();
  return (
    <CounterFrame
      title={t.counter.collectTitle}
      subtitle={t.counter.collectSubtitle}
    >
      {active_branch ? <CollectFlow /> : <NeedBranch />}
    </CounterFrame>
  );
}

function CollectFlow() {
  const { t } = useI18n();
  const toErrorText = useErrorMessage();
  const qrLookup = useQrLookup();
  const [mode, setMode] = useState<Mode>("scan");
  const [scanKey, setScanKey] = useState(0);
  const [scanError, setScanError] = useState<unknown>(null);
  const [payer, setPayer] = useState<Payer | null>(null);
  const [paid, setPaid] = useState<RedemptionOut | null>(null);

  const startOver = () => {
    setPayer(null);
    setPaid(null);
    setScanError(null);
    setScanKey((key) => key + 1);
    qrLookup.reset();
  };

  const onToken = (token: string) => {
    haptic(10);
    if (!token.startsWith(QR_PREFIX)) {
      setScanError(new ApiClientError("qr_invalid", 400, "qr_invalid"));
      return;
    }
    qrLookup.mutate(token, {
      onSuccess: (out) =>
        setPayer({ source: { kind: "qr", token }, customer: out.customer }),
      onError: setScanError,
    });
  };

  if (paid) return <PaidTicket redemption={paid} onAnother={startOver} />;
  if (payer) {
    return (
      <AmountStep
        payer={payer}
        onChangeCustomer={startOver}
        onPaid={(redemption) => setPaid(redemption)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Segmented
        label={t.counter.collectTitle}
        options={[
          { id: "scan", label: t.counter.scan },
          { id: "phone", label: t.counter.byPhone },
        ]}
        value={mode}
        onChange={(next) => {
          setMode(next);
          setScanError(null);
          qrLookup.reset();
        }}
        fullWidth
      />
      {mode === "phone" ? (
        <PhoneLookup
          onFound={(phone, customer) =>
            setPayer({ source: { kind: "phone", phone }, customer })
          }
        />
      ) : scanError ? (
        <Slip className="flex flex-col gap-4 p-5">
          <FormAlert>{toErrorText(scanError)}</FormAlert>
          <Button
            variant="primary"
            fullWidth
            className="min-h-12"
            onPress={() => {
              setScanError(null);
              setScanKey((key) => key + 1);
            }}
          >
            <ScanLine size={18} aria-hidden="true" />
            {t.counter.scanAgain}
          </Button>
        </Slip>
      ) : (
        <QrScannerPanel
          key={scanKey}
          onToken={onToken}
          isReading={qrLookup.isPending}
          onUsePhone={() => setMode("phone")}
        />
      )}
    </div>
  );
}

function PhoneLookup({
  onFound,
}: {
  onFound: (phone: string, customer: CustomerSummary) => void;
}) {
  const { t } = useI18n();
  const toErrorText = useErrorMessage();
  const lookup = useCustomerLookup();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string>();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lookup.isPending) return;
    const normalized = normalizeIndianMobile(phone);
    if (!normalized) {
      setError(t.validation.phone);
      return;
    }
    setError(undefined);
    lookup.mutate(normalized, {
      onSuccess: (out) => {
        if (out.customer) onFound(normalized, out.customer);
        else setError(t.errors.customer_not_found);
      },
      onError: (failure) => setError(toErrorText(failure)),
    });
  };

  return (
    <Slip className="p-5 animate-slip-in">
      <Form
        onSubmit={onSubmit}
        validationBehavior="aria"
        className="flex flex-col gap-4"
      >
        <PhoneField
          label={t.counter.customerPhone}
          value={phone}
          onChange={(value) => {
            setPhone(value);
            if (error) setError(undefined);
          }}
          error={error}
          autoFocus
          isRequired
        />
        <Button
          type="submit"
          variant="primary"
          fullWidth
          isDisabled={lookup.isPending}
          className="min-h-[3.25rem] text-[1.05rem]"
        >
          {lookup.isPending ? <Spinner size="sm" color="current" /> : null}
          {t.counter.find}
          {lookup.isPending ? null : <ArrowRight size={20} />}
        </Button>
      </Form>
    </Slip>
  );
}

type Pending = {
  challenge: PhoneRedeemStartOut;
  deadline: number;
  amount: number;
  channel: ConfirmChannel;
};

function AmountStep({
  payer,
  onChangeCustomer,
  onPaid,
}: {
  payer: Payer;
  onChangeCustomer: () => void;
  onPaid: (redemption: RedemptionOut) => void;
}) {
  const { t } = useI18n();
  const toErrorText = useErrorMessage();
  const program = useProgram({ enabled: payer.source.kind === "phone" });
  const qrRedeem = useQrRedeem();
  const phoneStart = usePhoneStart();
  const requestIds = useRequestIds();
  const [amount, setAmount] = useState<number | null>(null);
  const [amountError, setAmountError] = useState<string>();
  const [serverError, setServerError] = useState<unknown>(null);
  const [pending, setPending] = useState<Pending | null>(null);

  const { customer, source } = payer;
  const available = customer.available_paise;
  const presets = PRESETS.filter((paise) => paise <= available);
  const problem = (value: number | null): string | undefined => {
    if (value === null || value < 100) return t.validation.amount;
    if (value > available) return t.counter.notEnough;
    return undefined;
  };
  const liveProblem =
    amount === null ? undefined : (amountError ?? problem(amount));
  const busy = qrRedeem.isPending || phoneStart.isPending;
  const canSubmit = amount !== null && !liveProblem && !busy;
  const rescan =
    source.kind === "qr" &&
    serverError instanceof ApiClientError &&
    QR_RESCAN_CODES.has(serverError.code ?? "");

  const checkAmount = (): number | null => {
    const issue = problem(amount);
    if (issue || amount === null) {
      setAmountError(issue);
      return null;
    }
    setServerError(null);
    return amount;
  };

  const takeByQr = (token: string) => {
    const value = checkAmount();
    if (value === null || busy) return;
    const details = { qr_token: token, amount_paise: value };
    qrRedeem.mutate(
      { ...details, request_id: requestIds.idFor(details) },
      {
        onSuccess: (redemption) => {
          requestIds.done();
          haptic([12, 50, 18]);
          onPaid(redemption);
        },
        onError: setServerError,
      },
    );
  };

  const startPhone = (
    phone: string,
    channel: ConfirmChannel,
    value: number,
  ) => {
    phoneStart.mutate(
      { phone, amount_paise: value, channel },
      {
        onSuccess: (challenge) =>
          setPending({
            challenge,
            deadline: Date.now() + challenge.expires_in * 1000,
            amount: value,
            channel,
          }),
        onError: setServerError,
      },
    );
  };

  if (pending && source.kind === "phone") {
    return (
      <PhoneConfirm
        key={pending.challenge.challenge_id}
        challenge={pending.challenge}
        deadline={pending.deadline}
        amountPaise={pending.amount}
        isRestarting={phoneStart.isPending}
        onRestart={() =>
          startPhone(source.phone, pending.channel, pending.amount)
        }
        onCancel={() => setPending(null)}
        onPaid={onPaid}
      />
    );
  }

  const whatsappEnabled = program.data?.whatsapp_enabled ?? true;

  return (
    <div className="flex flex-col gap-4">
      <CustomerCard
        customer={customer}
        phone={source.kind === "phone" ? source.phone : undefined}
        onChange={onChangeCustomer}
      />
      {available > 0 ? (
        <Slip className="p-5">
          <AmountPicker
            label={t.counter.amount}
            value={amount}
            onChange={(value) => {
              setAmount(value);
              setAmountError(undefined);
            }}
            presets={presets}
            allPaise={available}
            error={liveProblem}
            hint={fmt(t.counter.readyToUse, {
              amount: formatRupees(available),
            })}
            isDisabled={busy}
          />
        </Slip>
      ) : (
        <Slip variant="dashed" className="p-4 text-ink-soft">
          {t.counter.nothingReady}
        </Slip>
      )}

      <div aria-live="polite">
        {serverError ? <FormAlert>{toErrorText(serverError)}</FormAlert> : null}
      </div>

      {rescan ? (
        <Button
          variant="primary"
          fullWidth
          className="min-h-14"
          onPress={onChangeCustomer}
        >
          <ScanLine size={20} aria-hidden="true" />
          {t.counter.scanAgain}
        </Button>
      ) : source.kind === "qr" ? (
        <Button
          variant="primary"
          fullWidth
          className="min-h-14 text-[1.1rem]"
          isDisabled={!canSubmit}
          onPress={() => takeByQr(source.token)}
        >
          {qrRedeem.isPending ? <Spinner size="sm" color="current" /> : null}
          {fmt(t.counter.takeAction, { amount: formatRupees(amount ?? 0) })}
        </Button>
      ) : (
        <div className="flex flex-col gap-2">
          {whatsappEnabled ? (
            <Button
              variant="primary"
              fullWidth
              className="min-h-14 text-[1.05rem]"
              isDisabled={!canSubmit}
              onPress={() => {
                const value = checkAmount();
                if (value !== null) startPhone(source.phone, "whatsapp", value);
              }}
            >
              {phoneStart.isPending ? (
                <Spinner size="sm" color="current" />
              ) : (
                <MessageCircle size={20} aria-hidden="true" />
              )}
              {t.counter.sendCode}
            </Button>
          ) : null}
          {customer.has_pin ? (
            <Button
              variant={whatsappEnabled ? "secondary" : "primary"}
              fullWidth
              className="min-h-14 text-[1.05rem]"
              isDisabled={!canSubmit}
              onPress={() => {
                const value = checkAmount();
                if (value !== null) startPhone(source.phone, "pin", value);
              }}
            >
              <KeyRound size={20} aria-hidden="true" />
              {t.counter.usePin}
            </Button>
          ) : null}
          {!whatsappEnabled && !customer.has_pin ? (
            <FormAlert>{t.errors.pin_not_set}</FormAlert>
          ) : null}
        </div>
      )}
    </div>
  );
}

function PaidTicket({
  redemption,
  onAnother,
}: {
  redemption: RedemptionOut;
  onAnother: () => void;
}) {
  const { t } = useI18n();
  const { customer } = redemption;
  return (
    <StampTicket
      stamp={t.counter.paid}
      at={redemption.created_at}
      title={fmt(t.counter.paidLine, {
        amount: formatRupees(redemption.amount_paise),
      })}
      lines={[
        customer.full_name || customer.phone_masked,
        fmt(t.counter.leftLine, {
          amount: formatRupees(customer.available_paise),
        }),
      ]}
      actions={
        <>
          <Button
            variant="primary"
            fullWidth
            className="min-h-[3.25rem]"
            onPress={onAnother}
          >
            {t.counter.takeAnother}
          </Button>
          <Link
            href={STAFF_ROUTES.home}
            className={cn(softLinkClass, "min-h-12 w-full")}
          >
            {t.counter.done}
          </Link>
        </>
      }
    />
  );
}
