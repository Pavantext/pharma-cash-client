import type { Messages } from "@/lib/i18n";
import type { FieldErrors } from "@/lib/validations/forms";

type ValidationKey = keyof Messages["validation"];

/** Turn zod issue keys (see lib/validations/forms) into text in the current language. */
export function validationText(
  t: Messages,
  errors: FieldErrors,
): Partial<Record<string, string>> {
  const out: Partial<Record<string, string>> = {};
  for (const [field, key] of Object.entries(errors)) {
    if (!key) continue;
    out[field] =
      key in t.validation
        ? t.validation[key as ValidationKey]
        : t.validation.required;
  }
  return out;
}
