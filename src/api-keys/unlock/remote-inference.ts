import "server-only";

import { coreClientEnv } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type InferenceAccessRefusal,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";

import { formatCreditAmount } from "@/products/credit-money";

import { API_KEYS_PAGE_PATH } from "../constants";
import { ApiUnlockHold } from "./enum";
import { scopedTranslation } from "./i18n";
import type { ApiUnlockDecision } from "./rules";
import { getApiUnlockDecision, isAdminUser } from "./status";

type LockedDecision = Extract<ApiUnlockDecision, { unlocked: false }>;

/** The automatic unlock time as shown in API errors, always in UTC. */
export function formatUnlockDateUtc(
  date: Date,
  locale: CountryLanguage,
): string {
  return new Intl.DateTimeFormat(toIntlLocale(locale), {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
}

export function inferenceAccessRefusal(
  decision: LockedDecision,
  baseUrl: string,
  remainingCredits = decision.allowanceRemaining,
): InferenceAccessRefusal {
  return {
    reason:
      decision.hold === ApiUnlockHold.PAYMENT_RISK ||
      decision.hold === ApiUnlockHold.REJECTED_CHECK
        ? "id_check_required"
        : "cap_reached",
    remainingCredits,
    unlocksAt: decision.unlocksAt?.toISOString() ?? null,
    verificationUrl: publicLink(`/${API_KEYS_PAGE_PATH}?verify=1`, {
      origin: baseUrl,
    }),
  };
}

export async function readRemoteInferenceRestriction(
  user: JwtPrivatePayloadType,
  reader?: Parameters<typeof getApiUnlockDecision>[3],
  now?: Date,
): Promise<LockedDecision | null> {
  const { decision } = await getApiUnlockDecision(
    user.id,
    isAdminUser(user),
    now,
    reader,
  );
  return decision.unlocked ? null : decision;
}

export function remoteInferenceRefused(
  decision: LockedDecision,
  locale: CountryLanguage,
  remainingCredits = decision.allowanceRemaining,
): ErrorResponseType {
  const refusal = inferenceAccessRefusal(
    decision,
    coreClientEnv.NEXT_PUBLIC_APP_URL,
    remainingCredits,
  );
  const { t } = scopedTranslation.scopedT(locale);
  const remaining = formatCreditAmount(refusal.remainingCredits, locale);
  // A plain waiting period unlocks on its own: name the date and keep the ID
  // check optional, without the photo-handling note (T-152).
  if (refusal.reason === "cap_reached" && decision.unlocksAt) {
    const params = {
      remaining,
      date: formatUnlockDateUtc(decision.unlocksAt, locale),
      url: refusal.verificationUrl,
    };
    return fail({
      message:
        decision.hold === ApiUnlockHold.CARD_VERIFICATION
          ? t("status.widget.cardVerificationError", params)
          : t("status.widget.remoteWaitingError", {
              ...params,
              days: decision.cardWaitDays,
            }),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      inferenceAccess: refusal,
      expected: true,
    });
  }
  const reason =
    refusal.reason === "id_check_required"
      ? t("status.widget.remoteRiskError", { url: refusal.verificationUrl })
      : t("status.widget.remoteAllowanceError", {
          url: refusal.verificationUrl,
          remaining,
        });
  return fail({
    message: t("status.widget.remoteErrorWithPrivacy", {
      reason,
      privacy: t("status.widget.remoteReviewPrivacy"),
    }),
    errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    inferenceAccess: refusal,
    expected: true,
  });
}
