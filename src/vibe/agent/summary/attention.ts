import "server-only";

import { and, count, eq, gte, lt } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";
import { ERROR_LOGS_ALIAS } from "next-vibe/logger/error-monitor/logs/constants";

import { scopedTranslation as providersTranslation } from "../ai-providers/i18n";
import { listOwnServers } from "../ai-providers/own-servers/repository";
import { providerKeyStatuses } from "../ai-providers/repository";
import {
  PROVIDER_KEY_PROBLEMS,
  type ProviderKeyState,
} from "../ai-providers/schema";
import {
  CUT_OFF_TURNS,
  StreamErrorType,
  TURN_PAUSES,
} from "../ai-stream/repository/run-state/constants";
import { chatMessages } from "../chat/db";
import { ChatMessageRole } from "../chat/enum";
import type { AiSummaryT } from "./i18n";

const PROVIDERS = "ai-providers";

/** What to do about a provider problem. The rest is up to its account. */
const HINTS: Partial<Record<ProviderKeyState, "key" | "balance">> = {
  rejected: "key",
  empty: "balance",
  low: "balance",
};

/** Answers that failed, by who can do something about it. */
export interface FailedAnswers {
  /** A provider refused the account of this installation. */
  account: number;
  /** A provider refused the content under its own rules. */
  refused: number;
  error: number;
}

function failureOf(errorType: string | null): keyof FailedAnswers | null {
  // 402: the person's own credits or limit are used up, nothing failed.
  if (
    errorType === "402" ||
    (errorType !== null &&
      (TURN_PAUSES.has(errorType) || CUT_OFF_TURNS.has(errorType)))
  ) {
    return null;
  }
  if (errorType === StreamErrorType.PROVIDER_ACCOUNT_HELD) {
    return "account";
  }
  return errorType === StreamErrorType.CONTENT_FILTERED || errorType === "422"
    ? "refused"
    : "error";
}

export async function readFailedAnswers(
  from: Date,
  to: Date,
): Promise<FailedAnswers> {
  const rows = await db
    .select({ errorType: chatMessages.errorType, total: count() })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.role, ChatMessageRole.ERROR),
        gte(chatMessages.createdAt, from),
        lt(chatMessages.createdAt, to),
      ),
    )
    .groupBy(chatMessages.errorType);
  const failed: FailedAnswers = { account: 0, refused: 0, error: 0 };
  for (const { errorType, total } of rows) {
    const reason = failureOf(errorType);
    if (reason) {
      failed[reason] += total;
    }
  }
  return failed;
}

export function failedTotal(failed: FailedAnswers): number {
  return failed.account + failed.refused + failed.error;
}

type StatusResult = Extract<SenseResult, { kind: "status" }>;

/** What an administrator has to do, each line with the place to do it. */
export async function attentionFigure(
  failed: FailedAnswers,
  locale: CountryLanguage,
  t: AiSummaryT,
): Promise<StatusResult> {
  const [keys, servers] = await Promise.all([
    providerKeyStatuses(),
    listOwnServers(),
  ]);
  const { t: tProviders } = providersTranslation.scopedT(locale);
  const number = new Intl.NumberFormat(stableIntlLocale(locale));
  const items: StatusResult["items"] = [];
  if (servers.length === 0 && keys.every(({ state }) => state === "missing")) {
    items.push({
      key: "no-provider",
      label: t("noProvider"),
      state: "critical",
      detail: t("noProviderHint"),
      link: { tool: PROVIDERS, label: t("openProviders") },
    });
  }
  for (const { envKey, name, state } of keys) {
    if (PROVIDER_KEY_PROBLEMS.has(state)) {
      items.push({
        key: envKey,
        label: `${name}: ${tProviders(`list.states.${state}`)}`,
        state: state === "low" ? "warning" : "critical",
        detail: t(`providerHint.${HINTS[state] ?? "account"}`),
        link: { tool: PROVIDERS, label: t("openProviders") },
      });
    }
  }
  if (failed.account > 0) {
    items.push({
      key: "failed-account",
      label: t("failedAccount", { count: number.format(failed.account) }),
      state: "critical",
      detail: t("providerHint.account"),
      link: { tool: PROVIDERS, label: t("openProviders") },
    });
  }
  if (failed.error > 0) {
    items.push({
      key: "failed-error",
      label: t("failedError", { count: number.format(failed.error) }),
      state: "warning",
      detail: t("failedErrorHint"),
      link: { tool: ERROR_LOGS_ALIAS, label: t("openErrorLog") },
    });
  }
  if (failed.refused > 0) {
    items.push({
      key: "failed-refused",
      label: t("failedRefused", { count: number.format(failed.refused) }),
      state: "warning",
      detail: t("failedRefusedHint"),
      link: { tool: "approved-models", label: t("openModels") },
    });
  }
  return {
    kind: "status",
    items:
      items.length > 0
        ? items
        : [{ key: "ok", label: t("nothingToDo"), state: "ok" }],
  };
}
