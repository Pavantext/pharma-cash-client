import { ApiClientError } from "@/lib/api/client";
import { en } from "@/lib/i18n/messages/en";
import { kn } from "@/lib/i18n/messages/kn";
import { errorMessage } from "./messages";

const err = (status: number, code?: string) =>
  new ApiClientError("server detail", status, code);

describe("errorMessage", () => {
  it("uses the translation for codes the app knows", () => {
    expect(errorMessage(err(401, "invalid_credentials"), en)).toBe(
      en.errors.invalid_credentials,
    );
    expect(errorMessage(err(429, "account_locked"), kn)).toBe(
      kn.errors.account_locked,
    );
    expect(errorMessage(err(409, "phone_taken"), en)).toBe(
      en.errors.phone_taken,
    );
  });

  it.each([
    "session_revoked",
    "session_expired",
    "refresh_token_reused",
    "missing_refresh_token",
    "token_expired",
  ])("maps %s to 'session ended'", (code) => {
    expect(errorMessage(err(401, code), en)).toBe(en.errors.session_ended);
  });

  it.each(["invalid_google_token", "google_not_configured"])(
    "maps %s to the Google failure message",
    (code) => {
      expect(errorMessage(err(401, code), en)).toBe(en.errors.google_failed);
    },
  );

  it("recognises network problems", () => {
    expect(errorMessage(err(0, "network"), en)).toBe(en.errors.network);
    expect(errorMessage(err(408), en)).toBe(en.errors.network);
  });

  it("falls back by status", () => {
    expect(errorMessage(err(422), en)).toBe(en.errors.validation_error);
    expect(errorMessage(err(404), en)).toBe(en.errors.not_found);
    expect(errorMessage(err(429), en)).toBe(en.errors.rate_limited);
  });

  it("never shows raw server text for unknown errors", () => {
    expect(errorMessage(err(500, "something_new"), en)).toBe(en.errors.generic);
    expect(errorMessage(new Error("boom"), en)).toBe(en.errors.generic);
    expect(errorMessage("weird", en)).toBe(en.errors.generic);
  });
});

describe("errorMessage for rewards", () => {
  it.each([
    "insufficient_float",
    "amount_too_large",
    "cannot_give_to_self",
    "insufficient_balance",
    "qr_invalid",
    "qr_expired",
    "qr_used",
    "otp_invalid",
    "otp_expired",
    "otp_too_many_attempts",
    "pin_invalid",
    "pin_locked",
    "pin_not_set",
    "customer_not_found",
    "channel_disabled",
    "credit_not_cancellable",
    "redemption_already_reversed",
    "activation_invalid",
    "activation_expired",
    "weak_pin",
    "branch_not_selected",
  ] as const)("translates %s", (code) => {
    expect(errorMessage(err(409, code), en)).toBe(en.errors[code]);
    expect(errorMessage(err(409, code), kn)).toBe(kn.errors[code]);
  });
});
