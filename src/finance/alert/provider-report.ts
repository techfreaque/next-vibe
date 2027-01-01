import "server-only";

import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";

import usageDefinition from "@/credits/analytics/usage/definition";
import { alertFormats } from "@/messenger/alert-cases/format";
import {
  type AlertContext,
  type AlertReport,
  type AlertStep,
  defineAlert,
  toolCall,
} from "@/messenger/alert-cases/report";

import absorbedDefinition from "../absorbed-costs/definition";
import { FINANCE_CONFIG } from "../config";
import { FinanceAlertType, IngestScope } from "../enum";
import { financeEnv } from "../env";
import ingestDefinition from "../ingest/definition";
import { isCreditsUsedUp, providerSpendEvidence } from "../logic";
import marginDefinition from "../margin-guard/definition";
import { PROVIDER_ADAPTERS } from "../sources/providers";
import { type ProviderAlertFacts, providerAlertFactsSchema } from "./facts";
import { scopedTranslation } from "./i18n";
import { spendMood } from "./signal";
import {
  loadProviderMoney,
  modelsAtProvider,
  type ProviderMoney,
} from "./state";

/** Balances are read every 15 minutes. */
const BALANCE_QUIET_MINUTES = 45;
/** Without a readable balance only time can end the case. */
const UNREADABLE_QUIET_MINUTES = 6 * 60;
const TOP_UP_DAYS = 7;
const MODEL_NAMES_SHOWN = 6;

type Case =
  | "low"
  | "empty"
  | "unreadable"
  | "hosts"
  | "covered"
  | "loss"
  | "unexplained";

function caseOf({ item }: ProviderAlertFacts): Case {
  if (item.type !== FinanceAlertType.LOW_BALANCE) {
    return spendMood(item);
  }
  if (isCreditsUsedUp(item)) {
    return "empty";
  }
  if (item.dedupKey.startsWith("stale-reading:")) {
    return "unreadable";
  }
  return typeof item.metadata.emptyHosts === "string" ? "hosts" : "low";
}

const isMoneyCase = (kind: Case): boolean => kind === "low" || kind === "empty";

/** A day at the current use, or a normal one if that is more. */
function dayNeed(money: ProviderMoney | null, perHourUsd: number): number {
  const measured = Math.max(money?.daySpendUsd ?? 0, money?.normalDayUsd ?? 0);
  return measured > 0 ? measured : perHourUsd * 24;
}

async function compose(
  facts: ProviderAlertFacts,
  context: AlertContext,
): Promise<AlertReport> {
  const { locale } = context;
  const { t } = scopedTranslation.scopedT(locale);
  const { usd, precise, percent, number, time, duration } =
    alertFormats(locale);
  const { metadata } = facts.item;
  const num = (key: string): number | undefined => {
    const value = metadata[key];
    return typeof value === "number" ? value : undefined;
  };
  const kind = caseOf(facts);
  const adapter = PROVIDER_ADAPTERS.find(
    ({ source }) => source === facts.provider,
  );
  const provider = adapter?.label ?? "";
  const money = await loadProviderMoney(facts.provider);
  const solved = context.solvedAt !== null;

  const perHour = num("perHourUsd") ?? (money?.daySpendUsd ?? 0) / 24;
  const balance =
    (solved ? money?.balanceUsd : undefined) ??
    num("balanceUsd") ??
    money?.balanceUsd ??
    null;
  const credits = num("balanceCredits");
  const left =
    credits !== undefined
      ? t("credits", { count: number.format(credits) })
      : balance === null
        ? t("unknown")
        : usd.format(balance);
  const need = dayNeed(money, perHour);
  const runway =
    num("runwayHours") ??
    (balance !== null && need > 0 ? (balance / need) * 24 : undefined);
  const topUp = Math.max(
    20,
    Math.ceil((need * TOP_UP_DAYS - (balance ?? 0)) / 10) * 10,
  );

  const spend = num("spendUsd") ?? 0;
  const hours = num("elapsedHours") ?? 1;
  const normalHour = num("trailingAvgHourlyUsd");
  const evidence = providerSpendEvidence(metadata);
  const billed =
    num("billedUsd") ??
    ((num("ledgerPackCredits") ?? 0) + (num("ledgerFreeCredits") ?? 0)) *
      FINANCE_CONFIG.creditValueUsd;
  const absorbed = num("ledgerAbsorbedCostUsd") ?? 0;
  // Stored as "user <id>", or a list of them with their share.
  const top = [metadata.topWallet, metadata.topWallets]
    .flatMap((value) => (typeof value === "string" ? [value] : []))
    .join(" ");
  const person = /user ([\da-f-]{36})/.exec(top)?.[1];
  const share =
    num("topWalletSharePct") ?? Number(/ (\d+)%/.exec(top)?.[1] ?? Number.NaN);

  const { stop, moveCount } = modelsAtProvider(facts.provider);
  const stopNames = [
    ...stop.slice(0, MODEL_NAMES_SHOWN),
    ...(stop.length > MODEL_NAMES_SHOWN
      ? [t("more", { count: number.format(stop.length - MODEL_NAMES_SHOWN) })]
      : []),
  ].join(", ");
  const values = {
    provider,
    left,
    amount: usd.format(topUp),
    rate: usd.format(perHour),
    lasts: runway === undefined ? t("unknown") : duration(runway),
    spend: usd.format(spend),
    hours: duration(hours),
    normal: normalHour === undefined ? "" : usd.format(normalHour * hours),
    ratio: normalHour && hours ? number.format(spend / hours / normalHour) : "",
    billed: usd.format(billed),
    loss: usd.format(Math.max(0, spend - billed)),
    absorbed: usd.format(absorbed),
    unexplained: usd.format(evidence.unexplainedUsd),
    share: Number.isNaN(share) ? "" : percent.format(share / 100),
    accounts: number.format(num("ledgerWallets") ?? 0),
    calls: number.format(num("ledgerCalls") ?? 0),
    stopCount: number.format(stop.length),
    stopNames,
    moveCount: number.format(moveCount),
    since: time.format(context.openedAt),
    hosts: String(metadata.emptyHosts ?? ""),
    prices: String(metadata.emptyHostPrices ?? ""),
    reason: String(metadata.reason ?? ""),
    unassigned: usd.format(num("unassignedUsd") ?? 0),
    trigger: usd.format(num("autoTopUpTriggerUsd") ?? 0),
    threshold:
      num("thresholdCredits") === undefined
        ? usd.format(num("thresholdUsd") ?? 0)
        : t("credits", { count: number.format(num("thresholdCredits") ?? 0) }),
    stale: duration(num("staleHours") ?? FINANCE_CONFIG.staleReadingHours),
  };

  const account = adapter && {
    label: t("open", { provider }),
    href: adapter.account.url,
  };
  const reread = toolCall(
    ingestDefinition.POST,
    { scope: IngestScope.BALANCES, dryRun: false },
    context,
  );
  const usage = toolCall(
    usageDefinition.GET,
    {
      range: AnalyticsRange.LAST_7_DAYS,
      provider: adapter?.apiProviders[0],
      person: Number.isNaN(share) || share < 50 ? undefined : person,
    },
    context,
  );
  const absorbedCosts = toolCall(absorbedDefinition.GET, { days: 2 }, context);
  const margins = toolCall(marginDefinition.POST, { dryRun: true }, context);
  const steps: Record<
    | "topUp"
    | "assign"
    | "reread"
    | "usage"
    | "compare"
    | "key"
    | "write"
    | "absorbed"
    | "margins",
    AlertStep
  > = {
    topUp: {
      title: t("steps.topUp.title", values),
      effect: t("steps.topUp.effect", values),
      link: account,
    },
    assign: {
      title: t("steps.assign.title", values),
      effect: t("steps.assign.effect", values),
      link: account,
    },
    reread: {
      title: t("steps.reread.title"),
      effect: t("steps.reread.effect"),
      command: reread.command,
      link: { label: t("steps.reread.link"), href: reread.href },
    },
    usage: {
      title: t("steps.usage.title", values),
      effect: t("steps.usage.effect"),
      command: usage.command,
      link: { label: t("steps.usage.link"), href: usage.href },
    },
    compare: {
      title: t("steps.compare.title", values),
      effect: t("steps.compare.effect", {
        setting: adapter?.account.envKey ?? "",
      }),
      link: account,
    },
    key: {
      title: t("steps.key.title", values),
      effect: t("steps.key.effect", {
        setting: adapter?.account.envKey ?? "",
      }),
      link: account,
    },
    absorbed: {
      title: t("steps.absorbed.title"),
      effect: t("steps.absorbed.effect"),
      command: absorbedCosts.command,
      link: { label: t("steps.absorbed.link"), href: absorbedCosts.href },
    },
    margins: {
      title: t("steps.margins.title"),
      effect: t("steps.margins.effect"),
      command: margins.command,
      link: { label: t("steps.margins.link"), href: margins.href },
    },
    write: {
      title: t("steps.write.title", values),
      effect: t("steps.write.effect", values),
      link: account,
    },
  };
  const unassigned = (num("unassignedUsd") ?? 0) > 0;
  const ordered: Record<Case, AlertStep[]> = {
    low: [unassigned ? steps.assign : steps.topUp, steps.reread, steps.usage],
    empty: [unassigned ? steps.assign : steps.topUp, steps.reread],
    unreadable: [steps.key, steps.reread],
    hosts: [steps.write, steps.usage],
    covered: [steps.usage],
    loss: [steps.usage, absorbed > 0 ? steps.absorbed : steps.margins],
    unexplained: [steps.compare, steps.usage],
  };

  const cause = ((): string => {
    switch (kind) {
      case "low":
      case "empty":
        if (unassigned) {
          return t("cause.unassigned", values);
        }
        if (num("autoTopUpTriggerUsd") !== undefined) {
          return t(
            metadata.autoTopUpFailed === true
              ? "cause.autoTopUpFailed"
              : "cause.autoTopUpDue",
            values,
          );
        }
        return money?.normalDayUsd &&
          money.daySpendUsd !== null &&
          money.daySpendUsd > 1.5 * money.normalDayUsd
          ? t("cause.moreUse", {
              spend: usd.format(money.daySpendUsd),
              normal: usd.format(money.normalDayUsd),
            })
          : t("cause.normalUse");
      case "unreadable":
        return t("cause.unreadable", values);
      case "hosts":
        return t("cause.hosts", values);
      case "unexplained":
        return t("cause.unexplained", values);
      default:
        return absorbed > 0 && kind === "loss"
          ? t("cause.absorbed", values)
          : t(share >= 50 ? "cause.onePerson" : "cause.manyPeople", values);
    }
  })();

  const stops =
    stop.length > 0 ? t("ifNothing.stop", values) : t("ifNothing.noStop");
  const moves = moveCount > 0 ? t("ifNothing.move", values) : "";
  const consequence = {
    low: [stops, moves].filter(Boolean).join(" "),
    empty: [stops, moves].filter(Boolean).join(" "),
    unreadable: t("ifNothing.unreadable"),
    hosts: t("ifNothing.hosts"),
    covered: t("ifNothing.covered", values),
    loss: t("ifNothing.loss"),
    unexplained: t("ifNothing.unexplained"),
  }[kind];

  const spendProof = [
    evidence.ledgerAvailable || metadata.spendBasis === "usage-ledger"
      ? t("proof.calls", values)
      : "",
    metadata.spendBasis === "provider-api"
      ? t("proof.split", {
          explained: precise.format(evidence.explainedUsd),
          timing: precise.format(evidence.timingUsd),
          unexplained: precise.format(evidence.unexplainedUsd),
        })
      : t("proof.estimate"),
  ];
  return {
    subject: t(
      solved
        ? isMoneyCase(kind)
          ? "over.money.subject"
          : "over.subject"
        : `cases.${kind}.subject`,
      values,
    ),
    summary: t(
      solved
        ? isMoneyCase(kind)
          ? "over.money.summary"
          : "over.summary"
        : kind === "low" && runway === undefined
          ? "cases.low.belowLimit"
          : `cases.${kind}.summary`,
      values,
    ),
    effects: [
      isMoneyCase(kind) || balance !== null
        ? { label: t("figures.left"), value: left }
        : null,
      runway === undefined || solved || !isMoneyCase(kind)
        ? null
        : { label: t("figures.lasts"), value: values.lasts },
      money?.daySpendUsd
        ? {
            label: t("figures.daySpend"),
            value: usd.format(money.daySpendUsd),
            normal: money.normalDayUsd
              ? usd.format(money.normalDayUsd)
              : undefined,
          }
        : null,
      isMoneyCase(kind) && stop.length > 0 && !solved
        ? { label: t("figures.stop"), value: values.stopCount }
        : null,
      kind === "covered" || kind === "loss"
        ? { label: t("figures.paid"), value: values.billed }
        : null,
      kind === "loss" ? { label: t("figures.loss"), value: values.loss } : null,
      kind === "unexplained"
        ? { label: t("figures.unexplained"), value: values.unexplained }
        : null,
    ].filter((figure) => figure !== null),
    cause: {
      text: cause,
      proof: [
        ...(isMoneyCase(kind) || kind === "unreadable" || kind === "hosts"
          ? [
              money
                ? t("proof.read", { time: time.format(money.readAt), left })
                : "",
            ]
          : spendProof),
        kind === "hosts" ? t("proof.prices", values) : "",
      ].filter(Boolean),
    },
    steps: solved ? [] : ordered[kind],
    ifNothing: solved ? "" : consequence,
    details: [
      { label: t("figures.limit"), value: values.threshold },
      { label: t("figures.topAccount"), value: person ?? "" },
      {
        label: t("figures.window"),
        value:
          typeof metadata.debitWindow === "string" ? metadata.debitWindow : "",
      },
    ].filter(
      ({ label, value }) =>
        value !== "" &&
        (label !== t("figures.limit") ||
          num("thresholdUsd") !== undefined ||
          num("thresholdCredits") !== undefined),
    ),
  };
}

export const providerAlert = defineAlert({
  schema: providerAlertFactsSchema,
  tag: "finance",
  compose,
  /** Money is there again when it covers a day, not when one check is quiet. */
  isOver: async (facts, quiet) => {
    const kind = caseOf(facts);
    if (!isMoneyCase(kind) || quiet < BALANCE_QUIET_MINUTES) {
      return false;
    }
    const money = await loadProviderMoney(facts.provider);
    if (!money || money.balanceUsd === null) {
      return quiet >= UNREADABLE_QUIET_MINUTES;
    }
    const { thresholdUsd } = facts.item.metadata;
    return (
      money.balanceUsd > dayNeed(money, 0) &&
      money.balanceUsd >= (typeof thresholdUsd === "number" ? thresholdUsd : 0)
    );
  },
  quietMinutes: (facts) => {
    const kind = caseOf(facts);
    if (isMoneyCase(kind)) {
      return Number.POSITIVE_INFINITY;
    }
    if (kind === "unreadable") {
      return BALANCE_QUIET_MINUTES;
    }
    // Some providers bill by the day, so their next word comes a day later.
    return facts.item.metadata.spendDay === undefined ? 3 * 60 : 26 * 60;
  },
  alsoTo: (facts) =>
    isMoneyCase(caseOf(facts))
      ? financeEnv.LOW_BALANCE_ALERT_EXTRA_TO.split(",").filter(Boolean)
      : [],
});
