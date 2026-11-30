// Mirrors the server's password policy (app/core/security.py: password_problems).

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

export type PasswordRuleId =
  | "length"
  | "notDigits"
  | "noPhone"
  | "noSpaces"
  | "different"
  | "matches";

export type PasswordRule = { id: PasswordRuleId; ok: boolean };

export function passwordRules(
  password: string,
  options: { phone?: string | null; current?: string; confirm?: string },
): PasswordRule[] {
  const localPhone = options.phone?.replace(/^\+91/, "") ?? "";
  const rules: PasswordRule[] = [
    {
      id: "length",
      ok:
        password.length >= PASSWORD_MIN_LENGTH &&
        password.length <= PASSWORD_MAX_LENGTH,
    },
    { id: "notDigits", ok: password.length > 0 && !/^\d+$/.test(password) },
    {
      id: "noPhone",
      ok: password.length > 0 && !(localPhone && password.includes(localPhone)),
    },
    {
      id: "noSpaces",
      ok: password.length > 0 && password.trim() === password,
    },
  ];
  if (options.current !== undefined) {
    rules.push({
      id: "different",
      ok: password.length > 0 && password !== options.current,
    });
  }
  if (options.confirm !== undefined) {
    rules.push({
      id: "matches",
      ok: password.length > 0 && password === options.confirm,
    });
  }
  return rules;
}

export function allRulesPass(rules: PasswordRule[]): boolean {
  return rules.every((rule) => rule.ok);
}
