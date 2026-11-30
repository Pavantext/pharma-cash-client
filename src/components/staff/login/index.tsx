"use client";

import { Button, Form, Spinner, toast } from "@heroui/react";
import { ArrowRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  type FormEvent,
  Suspense,
  useCallback,
  useEffect,
  useState,
} from "react";
import { BrandMark, BrandSeal } from "@/components/shared/brand-mark";
import { FormAlert } from "@/components/shared/feedback";
import { PasswordField, PhoneField } from "@/components/shared/form-fields";
import { LanguageSwitch } from "@/components/shared/language-switch";
import { Perforation, Slip } from "@/components/shared/slip";
import { useLogin } from "@/hooks/auth/use-login";
import { useSession } from "@/hooks/auth/use-session";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import type { SessionContext } from "@/lib/api/types";
import { fmt, type Messages } from "@/lib/i18n";
import { firstName } from "@/lib/staff/people";
import { nextStaffRoute } from "@/lib/staff/routing";
import {
  type FieldErrors,
  fieldErrors,
  loginSchema,
} from "@/lib/validations/forms";
import { useI18n } from "@/providers/locale-provider";
import { GoogleButton } from "./google-button";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

export function LoginScreen() {
  return (
    <Suspense fallback={<PaperScreen />}>
      <LoginContent />
    </Suspense>
  );
}

/** Plain paper while we check whether this device is already signed in. */
function PaperScreen() {
  return (
    <div className="grid min-h-dvh place-items-center" aria-busy="true">
      <BrandSeal size={56} className="animate-pulse" />
    </div>
  );
}

function validationText(t: Messages, key: string | undefined) {
  if (!key) return undefined;
  return key in t.validation
    ? t.validation[key as keyof Messages["validation"]]
    : t.validation.required;
}

function LoginContent() {
  const { t, intlLocale } = useI18n();
  const router = useRouter();
  const redirect = useSearchParams().get("redirect");
  const { session, isLoading } = useSession();
  const loginMutation = useLogin();
  const toErrorText = useErrorMessage();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<unknown>(null);

  // Already signed in (or just signed in): go where this employee belongs.
  useEffect(() => {
    if (session) router.replace(nextStaffRoute(session, redirect));
  }, [session, redirect, router]);

  const onSignedIn = useCallback(
    (signedIn: SessionContext) => {
      toast.success(
        fmt(t.login.welcome, { name: firstName(signedIn.user.full_name) }),
      );
    },
    [t],
  );

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loginMutation.isPending) return;
    setServerError(null);
    const parsed = loginSchema.safeParse({ phone, password });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    loginMutation.mutate(parsed.data, {
      onSuccess: onSignedIn,
      onError: setServerError,
    });
  };

  if (isLoading || session) return <PaperScreen />;

  const today = new Intl.DateTimeFormat(intlLocale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <Watermark />

      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-5">
        <div className="flex justify-end pt-4 [&_button]:min-h-9 [&_button]:px-3 [&_button]:text-[0.85rem]">
          <LanguageSwitch />
        </div>

        <header className="mt-6 animate-rise">
          <BrandMark size={40} />
          <p className="eyebrow mt-7">{t.login.eyebrow}</p>
          <h1 className="font-display mt-2 text-[2.6rem] leading-[1.02] text-ink text-balance">
            {t.login.title}
          </h1>
          <p className="mt-3 text-muted text-pretty">{t.login.subtitle}</p>
        </header>

        <div
          className="mt-7 animate-slip-in"
          style={{ animationDelay: "80ms" }}
        >
          <Slip className="ruled relative overflow-hidden p-5 [background-position:0_14px] sm:p-6">
            <div
              aria-hidden="true"
              className="mb-4 flex items-baseline justify-between border-b border-rule pb-3"
            >
              <span className="font-display text-[1.7rem] leading-none text-seal">
                Rx
              </span>
              <span className="font-mono text-[0.78rem] tracking-[0.14em] text-muted uppercase">
                {today}
              </span>
            </div>

            <Form
              onSubmit={onSubmit}
              validationBehavior="aria"
              className="flex flex-col gap-4"
            >
              <PhoneField
                label={t.login.phone}
                value={phone}
                onChange={(value) => {
                  setPhone(value);
                  if (errors.phone)
                    setErrors((e) => ({ ...e, phone: undefined }));
                }}
                placeholder={t.login.phonePlaceholder}
                error={validationText(t, errors.phone)}
                autoFocus
                isRequired
              />
              <PasswordField
                label={t.login.password}
                value={password}
                onChange={(value) => {
                  setPassword(value);
                  if (errors.password)
                    setErrors((e) => ({ ...e, password: undefined }));
                }}
                error={validationText(t, errors.password)}
                autoComplete="current-password"
                isRequired
              />

              <div aria-live="polite">
                {serverError ? (
                  <FormAlert>{toErrorText(serverError)}</FormAlert>
                ) : null}
              </div>

              <Button
                type="submit"
                variant="primary"
                fullWidth
                isDisabled={loginMutation.isPending}
                className="mt-1 min-h-[3.25rem] text-[1.05rem]"
              >
                {loginMutation.isPending ? (
                  <>
                    <Spinner size="sm" color="current" />
                    {t.login.submitting}
                  </>
                ) : (
                  <>
                    {t.login.submit}
                    <ArrowRight size={20} />
                  </>
                )}
              </Button>
            </Form>

            {GOOGLE_CLIENT_ID ? (
              <>
                <div
                  className="my-5 flex items-center gap-3"
                  aria-hidden="true"
                >
                  <span className="h-px flex-1 bg-rule" />
                  <span className="eyebrow">{t.login.or}</span>
                  <span className="h-px flex-1 bg-rule" />
                </div>
                <GoogleButton
                  clientId={GOOGLE_CLIENT_ID}
                  onSignedIn={onSignedIn}
                  onError={setServerError}
                />
              </>
            ) : null}
          </Slip>
          <Perforation className="mx-5 mt-1" />
        </div>

        <div className="mt-5 flex flex-col gap-2 px-1 text-[0.9rem] text-muted">
          <p>{t.login.forgot}</p>
          <p>{t.login.noAccount}</p>
        </div>

        <footer className="mt-auto flex items-center justify-center gap-2 py-8 text-[0.88rem] text-ink-soft">
          <BrandSeal size={18} />
          <span className="font-display">{t.app.tagline}</span>
        </footer>
      </div>
    </div>
  );
}

/** A large, faint outline of the PharmaCash seal behind the header. */
function Watermark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 300"
      className="pointer-events-none absolute -top-16 -right-24 size-[22rem] rotate-[-14deg] text-ink-green opacity-[0.07] sm:-right-10"
    >
      <circle
        cx="150"
        cy="150"
        r="140"
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
      />
      <circle
        cx="150"
        cy="150"
        r="124"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="6 7"
      />
      <circle
        cx="150"
        cy="150"
        r="84"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect
        x="128"
        y="88"
        width="44"
        height="124"
        rx="12"
        fill="currentColor"
      />
      <rect
        x="88"
        y="128"
        width="124"
        height="44"
        rx="12"
        fill="currentColor"
      />
    </svg>
  );
}
