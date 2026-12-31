import "server-only";

import { and, count, eq, gte, lt, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type {
  SenseLink,
  SenseResult,
} from "next-vibe/dataflow/views/contracts/schema";
import { z } from "zod";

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
import { routeLabel } from "../models/access/approval-list.server";
import { findModelName } from "../models/all-models";
import { ApiProvider } from "../models/models";
import type { AiSummaryT } from "./i18n";

const PROVIDERS = "ai-providers";

/** What to do about a provider problem. The rest is up to its account. */
const HINTS: Partial<Record<ProviderKeyState, "key" | "balance">> = {
  rejected: "key",
  empty: "balance",
  low: "balance",
};

/** Who can do something about a failed answer. */
const FAILURES = [
  /** A provider refused the account of this installation. */
  "account",
  "error",
  /** A provider refused the content under its own rules. */
  "refused",
] as const;
type Failure = (typeof FAILURES)[number];

/** Failed answers of one model. Older rows do not always name it. */
interface FailedModel {
  failure: Failure;
  model: string | null;
  /** The provider that failed, where it was recorded. */
  provider: string | null;
  total: number;
}

/** Models named one by one. The rest shares a line. */
const NAMED_MODELS = 3;

/** By the stored type of the message and the key of its reason. */
export function failureOf(
  errorType: string | null,
  key: string | null,
): Failure | null {
  // The person's own credits or limit are used up, nothing failed.
  if (
    errorType === String(ErrorResponseTypes.PAYMENT_REQUIRED.errorCode) ||
    key === ErrorResponseTypes.PAYMENT_REQUIRED.errorKey ||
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
): Promise<FailedModel[]> {
  const answered = alias(chatMessages, "answered");
  const streamError = sql`${chatMessages.metadata}->'streamError'`;
  const route = sql`${streamError}->'refusal'->'providerRoute'`;
  const key = sql<string | null>`${streamError}->>'key'`;
  const provider = sql<string | null>`${route}->>'apiProvider'`;
  // The step before the failure was written by the same model.
  const model = sql<
    string | null
  >`COALESCE(${chatMessages.model}, ${route}->>'model', ${answered.model})`;
  const rows = await db
    .select({
      errorType: chatMessages.errorType,
      key,
      model,
      provider,
      total: count(),
    })
    .from(chatMessages)
    .leftJoin(answered, eq(answered.id, chatMessages.parentId))
    .where(
      and(
        eq(chatMessages.role, ChatMessageRole.ERROR),
        gte(chatMessages.createdAt, from),
        lt(chatMessages.createdAt, to),
      ),
    )
    .groupBy(sql`1, 2, 3, 4`);
  const failed = new Map<string, FailedModel>();
  for (const row of rows) {
    const failure = failureOf(row.errorType, row.key);
    if (failure) {
      const id = `${failure}:${row.model}:${row.provider}`;
      const known = failed.get(id);
      failed.set(id, {
        failure,
        model: row.model,
        provider: row.provider,
        total: row.total + (known?.total ?? 0),
      });
    }
  }
  return [...failed.values()].toSorted((a, b) => b.total - a.total);
}

export function failedTotal(failed: readonly FailedModel[]): number {
  return failed.reduce((sum, { total }) => sum + total, 0);
}

type StatusResult = Extract<SenseResult, { kind: "status" }>;

type AttentionItem = StatusResult["items"][number];
type SummaryText = Parameters<AiSummaryT>[0];

/** What each failure asks for, and where. Without a tool: the error log. */
const FAILED = {
  account: {
    text: "failedAccount",
    state: "critical",
    hint: "providerHint.account",
    link: { tool: PROVIDERS },
    action: "openProviders",
  },
  error: {
    text: "failedError",
    state: "warning",
    hint: "failedErrorHint",
    link: null,
    action: "openErrorLog",
  },
  refused: {
    text: "failedRefused",
    state: "warning",
    hint: "failedRefusedHint",
    link: { tool: "approved-models" },
    action: "openModels",
  },
} as const satisfies Record<
  Failure,
  Pick<AttentionItem, "state"> & {
    text: SummaryText;
    hint: SummaryText;
    link: SenseLink | null;
    action: SummaryText;
  }
>;

function providerName(id: string | null): string | null {
  const known = z.enum(ApiProvider).safeParse(id);
  return known.success ? routeLabel(known.data) : id;
}

/** What an administrator has to do, each line with the place to do it. */
export async function attentionFigure(
  failed: readonly FailedModel[],
  errorLog: SenseLink,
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
  for (const failure of FAILURES) {
    const { text, state, hint, link, action } = FAILED[failure];
    const line = (
      id: string,
      total: number,
      model?: string,
      provider?: string | null,
    ): void => {
      const label = t(text, { count: number.format(total) });
      items.push({
        key: `failed-${failure}-${id}`,
        label: model ? `${model} · ${label}` : label,
        state,
        detail: provider ? `${provider}: ${t(hint)}` : t(hint),
        link: { ...(link ?? errorLog), label: t(action) },
      });
    };
    const rows = failed.filter((row) => row.failure === failure);
    const named = rows.filter(({ model }) => model).slice(0, NAMED_MODELS);
    for (const { model, provider, total } of named) {
      line(
        `${model}-${provider}`,
        total,
        findModelName(model ?? "") ?? model ?? "",
        providerName(provider),
      );
    }
    const rest = failedTotal(rows.filter((row) => !named.includes(row)));
    if (rest > 0) {
      line("rest", rest, named.length > 0 ? t("otherModels") : undefined);
    }
  }
  return {
    kind: "status",
    items:
      items.length > 0
        ? items
        : [{ key: "ok", label: t("nothingToDo"), state: "ok" }],
  };
}
