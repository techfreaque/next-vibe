import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  formatRelativeDate,
  stableIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";

import { scopedTranslation as providersTranslation } from "../ai-providers/i18n";
import { KEY_ROUTES } from "../ai-providers/key-models";
import { listOwnServers } from "../ai-providers/own-servers/repository";
import { providerKeyStatuses } from "../ai-providers/repository";
import {
  PROVIDER_KEY_PROBLEMS,
  type ProviderKeyState,
} from "../ai-providers/schema";
import { type Failure, FAILURES } from "./failed-answers/constants";
import {
  failedAnswersLink,
  type FailedModel,
  failedTotal,
  modelName,
  providerName,
  readFailedAnswers,
} from "./failed-answers/repository";
import type { AiSummaryT } from "./i18n";

const PROVIDERS = "ai-providers";

/** What to do about a provider problem. The rest is up to its account. */
const HINTS: Partial<Record<ProviderKeyState, "key" | "balance">> = {
  rejected: "key",
  empty: "balance",
  low: "balance",
};

/** What fails right now: older failures are in the list, not on the to-do. */
const RECENT_MS = 86_400_000;
/** Models named in one line, the most failures first. */
const NAMED_MODELS = 3;
/** More lines than this are no list of things to do. */
const MAX_LINES = 5;

type StatusResult = Extract<SenseResult, { kind: "status" }>;

type AttentionItem = StatusResult["items"][number];
type SummaryText = Parameters<AiSummaryT>[0];

/** Every failure opens its own answers. */
const FAILED = {
  account: {
    text: "failedAccount",
    state: "critical",
    hint: "providerHint.account",
  },
  error: { text: "failedError", state: "warning", hint: "failedErrorHint" },
  refused: {
    text: "failedRefused",
    state: "warning",
    hint: "failedRefusedHint",
  },
} as const satisfies Record<
  Failure,
  Pick<AttentionItem, "state"> & { text: SummaryText; hint: SummaryText }
>;

/** One line per provider that refuses the account, else one per failure. */
function failureLines(
  failed: readonly FailedModel[],
  range: { from: Date; to: Date },
  accountHint: (provider: string) => SummaryText,
  locale: CountryLanguage,
  t: AiSummaryT,
): AttentionItem[] {
  const number = new Intl.NumberFormat(stableIntlLocale(locale));
  const groups = new Map<
    string,
    { failure: Failure; provider: string | null; rows: FailedModel[] }
  >();
  for (const row of failed) {
    const { failure } = row;
    const provider = failure === "account" ? row.provider : null;
    const key = `failed-${failure}-${provider}`;
    const group = groups.get(key) ?? { failure, provider, rows: [] };
    group.rows.push(row);
    groups.set(key, group);
  }
  return [...groups]
    .toSorted(
      ([, a], [, b]) =>
        FAILURES.indexOf(a.failure) - FAILURES.indexOf(b.failure) ||
        failedTotal(b.rows) - failedTotal(a.rows),
    )
    .map(([key, { failure, provider, rows }]) => {
      const { text, state, hint } = FAILED[failure];
      const total = number.format(failedTotal(rows));
      const last = rows.reduce(
        (latest, row) => (row.last > latest ? row.last : latest),
        range.from,
      );
      const models = new Map<string, number>();
      for (const { model, total: amount } of rows) {
        const name = modelName(model);
        if (name) {
          models.set(name, (models.get(name) ?? 0) + amount);
        }
      }
      const mostly = [...models]
        .slice(0, NAMED_MODELS)
        .map(([name, amount]) => `${name} (${number.format(amount)})`)
        .join(", ");
      return {
        key,
        label: provider
          ? t("failedAccountOf", {
              provider: providerName(provider) ?? provider,
              count: total,
            })
          : t(text, { count: total }),
        state,
        detail: [
          mostly && t("failedMostly", { models: mostly }),
          t("failedLast", { when: formatRelativeDate(last, locale) }),
          failure === "account" && !provider
            ? t("failedProviderUnknown")
            : t(provider ? accountHint(provider) : hint),
        ]
          .filter(Boolean)
          .join(" "),
        link: failedAnswersLink(range, { failure, provider }, t("openFailed")),
      };
    });
}

/** The biggest ones, the last line names what is left out. */
function shortList(items: AttentionItem[], t: AiSummaryT): AttentionItem[] {
  if (items.length <= MAX_LINES) {
    return items;
  }
  const shown = items.slice(0, MAX_LINES - 1);
  const rest = items.slice(MAX_LINES - 1);
  return [
    ...shown,
    {
      key: "more",
      label: t("moreToDo", { count: rest.length }),
      state: rest[0].state,
      detail: rest.map(({ label }) => label).join(" · "),
      link: rest[0].link,
    },
  ];
}

/** What an administrator has to do now, each line with the place to do it. */
export async function attentionFigure(
  locale: CountryLanguage,
  t: AiSummaryT,
  now = new Date(),
): Promise<StatusResult> {
  const range = { from: new Date(now.getTime() - RECENT_MS), to: now };
  const [keys, servers, failed] = await Promise.all([
    providerKeyStatuses(),
    listOwnServers(),
    readFailedAnswers(range.from, range.to),
  ]);
  const { t: tProviders } = providersTranslation.scopedT(locale);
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
  const refusing = new Set(
    failed.flatMap(({ failure, provider }) =>
      failure === "account" && provider ? [provider] : [],
    ),
  );
  for (const { envKey, name, state } of keys) {
    // A provider whose answers fail has its line below, with the numbers.
    if (
      PROVIDER_KEY_PROBLEMS.has(state) &&
      !KEY_ROUTES[envKey]?.some((route) => refusing.has(route))
    ) {
      items.push({
        key: envKey,
        label: `${name}: ${tProviders(`list.states.${state}`)}`,
        state: state === "low" ? "warning" : "critical",
        detail: t(`providerHint.${HINTS[state] ?? "account"}`),
        link: { tool: PROVIDERS, label: t("openProviders") },
      });
    }
  }
  const accountHint = (provider: string): SummaryText => {
    const state = keys.find(({ envKey }) =>
      KEY_ROUTES[envKey]?.includes(provider),
    )?.state;
    return `providerHint.${(state && HINTS[state]) ?? "account"}`;
  };
  items.push(...failureLines(failed, range, accountHint, locale, t));
  return {
    kind: "status",
    items:
      items.length > 0
        ? shortList(
            items.toSorted(
              (a, b) =>
                Number(b.state === "critical") - Number(a.state === "critical"),
            ),
            t,
          )
        : [{ key: "ok", label: t("nothingToDo"), state: "ok" }],
  };
}
