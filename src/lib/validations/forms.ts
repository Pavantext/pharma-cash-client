import { z } from "zod";
import { normalizeIndianMobile } from "./phone";

// Error messages are i18n keys under `validation.*`; the form maps them to text.

const phone = z.string().transform((value, ctx) => {
  const normalized = normalizeIndianMobile(value);
  if (!normalized) {
    ctx.addIssue({ code: "custom", message: "phone" });
    return z.NEVER;
  }
  return normalized;
});

const name = z.string().trim().min(2, "name").max(120, "name");

const optionalEmail = z
  .string()
  .trim()
  .toLowerCase()
  .transform((value) => (value === "" ? null : value))
  .pipe(z.email("email").nullable());

export const loginSchema = z.object({
  phone,
  password: z.string().min(1, "required"),
});

export const memberSchema = z
  .object({
    full_name: name,
    phone,
    email: optionalEmail,
    role: z.enum(["admin", "staff"]),
    password: z.string().min(1, "required"),
    branch_ids: z.array(z.string()),
  })
  .refine((value) => value.role === "admin" || value.branch_ids.length > 0, {
    path: ["branch_ids"],
    message: "branchesRequired",
  });

export const memberUpdateSchema = z
  .object({
    full_name: name,
    email: optionalEmail,
    role: z.enum(["admin", "staff"]),
    branch_ids: z.array(z.string()),
  })
  .refine((value) => value.role === "admin" || value.branch_ids.length > 0, {
    path: ["branch_ids"],
    message: "branchesRequired",
  });

const optionalPhone = z.string().transform((value, ctx) => {
  if (value.trim() === "") return null;
  const normalized = normalizeIndianMobile(value);
  if (!normalized) {
    ctx.addIssue({ code: "custom", message: "phone" });
    return z.NEVER;
  }
  return normalized;
});

const optionalText = z
  .string()
  .trim()
  .max(255)
  .transform((value) => (value === "" ? null : value));

export const branchSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9][A-Z0-9-]{1,31}$/, "branchCode"),
  name,
  area: name,
  address: optionalText,
  phone: optionalPhone,
  is_main: z.boolean(),
});

export const branchUpdateSchema = branchSchema.omit({ code: true }).extend({
  is_active: z.boolean(),
});

export type FieldErrors = Partial<Record<string, string>>;

/** First issue per field, as i18n keys. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "");
    errors[field] ??= issue.message;
  }
  return errors;
}
