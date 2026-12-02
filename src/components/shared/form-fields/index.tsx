"use client";

import {
  Button,
  Description,
  FieldError,
  Input,
  InputGroup,
  Label,
  TextField,
} from "@heroui/react";
import { Eye, EyeOff } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useI18n } from "@/providers/locale-provider";

type BaseFieldProps = {
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: ReactNode;
  isRequired?: boolean;
  isDisabled?: boolean;
  autoFocus?: boolean;
  name?: string;
  className?: string;
};

type TextInputFieldProps = BaseFieldProps & {
  placeholder?: string;
  type?: "text" | "email";
  inputMode?: "text" | "email" | "numeric" | "decimal";
  autoComplete?: string;
  autoCapitalize?: "none" | "words" | "characters";
  maxLength?: number;
  mono?: boolean;
};

export function TextInputField({
  label,
  value,
  onChange,
  error,
  hint,
  isRequired,
  isDisabled,
  autoFocus,
  name,
  className,
  placeholder,
  type = "text",
  inputMode,
  autoComplete,
  autoCapitalize,
  maxLength,
  mono,
}: TextInputFieldProps) {
  return (
    <TextField
      fullWidth
      name={name}
      value={value}
      onChange={onChange}
      isInvalid={Boolean(error)}
      isRequired={isRequired}
      isDisabled={isDisabled}
      autoFocus={autoFocus}
      type={type}
      className={className}
    >
      <Label>{label}</Label>
      <Input
        placeholder={placeholder}
        inputMode={inputMode}
        autoComplete={autoComplete}
        autoCapitalize={autoCapitalize}
        maxLength={maxLength}
        className={mono ? "font-mono tracking-wide" : undefined}
      />
      {hint && !error ? <Description>{hint}</Description> : null}
      <FieldError>{error}</FieldError>
    </TextField>
  );
}

/** Indian mobile number with a fixed +91 prefix and a numeric keypad on phones. */
export function PhoneField({
  label,
  value,
  onChange,
  error,
  hint,
  isRequired,
  isDisabled,
  autoFocus,
  name = "phone",
  className,
  placeholder,
}: BaseFieldProps & { placeholder?: string }) {
  return (
    <TextField
      fullWidth
      name={name}
      value={value}
      onChange={onChange}
      isInvalid={Boolean(error)}
      isRequired={isRequired}
      isDisabled={isDisabled}
      autoFocus={autoFocus}
      type="tel"
      className={className}
    >
      <Label>{label}</Label>
      <InputGroup fullWidth>
        <InputGroup.Prefix className="font-mono text-ink-soft">
          +91
        </InputGroup.Prefix>
        <InputGroup.Input
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={placeholder}
          maxLength={16}
          className="font-mono tracking-wide"
        />
      </InputGroup>
      {hint && !error ? <Description>{hint}</Description> : null}
      <FieldError>{error}</FieldError>
    </TextField>
  );
}

/** Password with a show/hide eye. */
export function PasswordField({
  label,
  value,
  onChange,
  error,
  hint,
  isRequired,
  isDisabled,
  autoFocus,
  name = "password",
  className,
  autoComplete = "current-password",
  trailing,
}: BaseFieldProps & {
  autoComplete?: "current-password" | "new-password";
  /** Extra control next to the eye (e.g. "generate"). */
  trailing?: ReactNode;
}) {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      fullWidth
      name={name}
      value={value}
      onChange={onChange}
      isInvalid={Boolean(error)}
      isRequired={isRequired}
      isDisabled={isDisabled}
      autoFocus={autoFocus}
      type={visible ? "text" : "password"}
      className={className}
    >
      <Label>{label}</Label>
      <InputGroup fullWidth>
        <InputGroup.Input
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          className={visible ? "font-mono tracking-wide" : undefined}
        />
        <InputGroup.Suffix className="gap-1 pr-1">
          {trailing}
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label={visible ? t.common.hide : t.common.show}
            onPress={() => setVisible((v) => !v)}
            className="min-h-10 text-ink-soft"
          >
            {visible ? <EyeOff size={20} /> : <Eye size={20} />}
          </Button>
        </InputGroup.Suffix>
      </InputGroup>
      {hint && !error ? <Description>{hint}</Description> : null}
      <FieldError>{error}</FieldError>
    </TextField>
  );
}
