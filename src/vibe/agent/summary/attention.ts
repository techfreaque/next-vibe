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
import { ADVICES } from "./failed-answers/constants";
import { needsPerson } from "./failed-answers/reason";
import {
  type FailedAnswer,
  failedAnswersLink,
  modelName,
  providerName,
  readAnswers,
  stepLink,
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

/** A failure in words. An account that refuses is named by its provider. */
function failureText(
  { advice, failure, provider }: FailedAnswer,
  count: string,
  t: AiSummaryT,
): string {
  switch (advice) {
    case "account":
      return provider
        ? t("failedAccountOf", {
            provider: providerName(provider) ?? provider,
            count,
          })
        : t("failedAccount", { count });
    case "agentAccount":
      return t("failedAgentAccount", { count });
    case "errorLog":
      return t("failedNotSaved", { count });
    default:
      return t(failure === "refused" ? "failedRefused" : "failedError", {
        count,
      });
  }
}

/** One line per step somebody has to take, for an account one per provider. */
function failureLines(
  answers: readonly FailedAnswer[],
  range: { from: Date; to: Date },
  accountHint: (provider: string) => SummaryText,
  locale: CountryLanguage,
  t: AiSummaryT,
): AttentionItem[] {
  const number = new Intl.NumberFormat(stableIntlLocale(locale));
  // The newest answer of a group comes first and stands for it.
  const groups = Map.groupBy(
    answers.filter(({ advice }) => needsPerson(advice)),
    ({ advice, failure, provider }) =>
      `failed-${advice}-${failure}-${advice === "account" ? provider : ""}`,
  );
  return [...groups]
    .toSorted(
      ([, a], [, b]) =>
        ADVICES.indexOf(a[0].advice) - ADVICES.indexOf(b[0].advice) ||
        b.length - a.length,
    )
    .map(([key, group]) => {
      const [newest] = group;
      const { advice, failure, provider } = newest;
      const ofAccount = advice === "account";
      const models = Map.groupBy(
        group.flatMap(({ model }) => modelName(model) ?? []),
        (name) => name,
      );
      const mostly = [...models]
        .toSorted(([, a], [, b]) => b.length - a.length)
        .slice(0, NAMED_MODELS)
        .map(([name, { length }]) => `${name} (${number.format(length)})`)
        .join(", ");
      return {
        key,
        label: failureText(newest, number.format(group.length), t),
        state: ofAccount ? "critical" : "warning",
        detail: [
          mostly && t("failedMostly", { models: mostly }),
          t("failedLast", { when: formatRelativeDate(newest.at, locale) }),
          ofAccount
            ? t(provider ? accountHint(provider) : "failedProviderUnknown")
            : t(`failures.advice.${advice}`),
        ]
          .filter(Boolean)
          .join(" "),
        link: failedAnswersLink(range, {
          failure,
          advice,
          ...(ofAccount ? { provider } : {}),
        }),
        action: stepLink(advice, t),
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
    readAnswers({}, range, t),
  ]);
  const { t: tProviders } = providersTranslation.scopedT(locale);
  const items: StatusResult["items"] = [];
  if (servers.length === 0 && keys.every(({ state }) => state === "missing")) {
    items.push({
      key: "no-provider",
      label: t("noProvider"),
      state: "critical",
      detail: t("noProviderHint"),
      action: { tool: PROVIDERS, label: t("openProviders") },
    });
  }
  const refusing = new Set(
    failed.flatMap(({ advice, provider }) =>
      advice === "account" && provider ? [provider] : [],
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
        action: { tool: PROVIDERS, label: t("openProviders") },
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
