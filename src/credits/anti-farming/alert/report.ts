import "server-only";

import { isUnopenedWave } from "@/leads/analytics/automated-signups-sql";
import { alertFormats } from "@/messenger/alert-cases/format";
import {
  type AlertContext,
  type AlertReport,
  defineAlert,
  toolCall,
} from "@/messenger/alert-cases/report";

import {
  BURST_ALERT_COOLDOWN_HOURS,
  BURST_ALERT_WINDOW_MINUTES,
} from "../config";
import type { AntiFarmingEventKind } from "../db";
import reportDefinition from "../report/definition";
import wavesDefinition from "../signup-waves/definition";
import { signupWaveFacts } from "../signup-waves/facts";
import { type SignupAlertFacts, signupAlertFactsSchema } from "./facts";
import { scopedTranslation, type SignupAlertT } from "./i18n";

const LIMITS: Partial<
  Record<
    AntiFarmingEventKind,
    | "limit.accounts"
    | "limit.signups"
    | "limit.hosting"
    | "limit.visitors"
    | "limit.related"
  >
> = {
  subnet_account_limit: "limit.accounts",
  subnet_signup_limit: "limit.signups",
  asn_account_limit: "limit.hosting",
  ip_link_limit: "limit.visitors",
  related_pool_link: "limit.related",
};

function limitName(kind: string, t: SignupAlertT): string {
  const key = Object.entries(LIMITS).find(([name]) => name === kind)?.[1];
  return key ? t(key) : kind;
}

async function composeWave(
  facts: Extract<SignupAlertFacts, { about: "wave" }>,
  context: AlertContext,
  t: SignupAlertT,
): Promise<AlertReport> {
  const { usd, number, day } = alertFormats(context.locale);
  // The wave grows after the first mail, so every mail shows it as it is now.
  const now = await signupWaveFacts(facts.wave);
  const accounts = Math.max(facts.accounts, now?.accounts ?? 0);
  const date = /^wave:(\d{4}-\d{2}-\d{2}):/.exec(facts.wave)?.[1];
  const values = {
    count: number.format(accounts),
    day: day(date ?? context.openedAt.toISOString()),
    all: number.format(now?.signupsThatDay ?? accounts),
    normal: number.format(now?.signupsNormalDay ?? 0),
    credits: number.format(now?.freeCredits ?? 0),
    cost: usd.format(now?.costUsd ?? 0),
    label: facts.label,
  };
  const subject = t("cases.wave.subject", values);
  const solved = context.solvedAt !== null;
  const look = toolCall(
    wavesDefinition.POST,
    { dryRun: true, lookbackDays: 2 },
    context,
  );
  const undo = toolCall(
    wavesDefinition.POST,
    { undo: facts.wave, dryRun: false },
    context,
  );
  return {
    subject: solved ? t("over.subject", { subject }) : subject,
    summary: t(solved ? "over.wave" : "cases.wave.summary", values),
    effects: [
      { label: t("figures.accounts"), value: values.count },
      ...(now
        ? [
            {
              label: t("figures.signups"),
              value: values.all,
              normal: values.normal,
            },
            { label: t("figures.credits"), value: values.credits },
            { label: t("figures.cost"), value: values.cost },
          ]
        : []),
    ],
    cause: {
      text: isUnopenedWave(facts.wave)
        ? t("cause.unopened")
        : t("cause.pattern", values),
      proof: [],
    },
    steps: solved
      ? []
      : [
          {
            title: t("steps.shared.title"),
            effect: t("steps.shared.effect"),
            done: true,
          },
          {
            title: t("steps.look.title"),
            effect: t("steps.look.effect"),
            command: look.command,
            link: { label: t("steps.look.link"), href: look.href },
          },
          {
            title: t("steps.undo.title"),
            effect: t("steps.undo.effect"),
            command: undo.command,
            link: { label: t("steps.undo.link"), href: undo.href },
          },
        ],
    ifNothing: solved ? "" : t("cases.wave.ifNothing"),
    details: [{ label: t("figures.wave"), value: facts.wave }],
  };
}

function composeLimits(
  facts: Extract<SignupAlertFacts, { about: "limits" }>,
  context: AlertContext,
  t: SignupAlertT,
): AlertReport {
  const { number } = alertFormats(context.locale);
  const [top] = facts.top;
  const values = {
    count: number.format(facts.signals),
    networks: number.format(facts.networks),
  };
  const subject = t("cases.limits.subject", values);
  const solved = context.solvedAt !== null;
  const report = toolCall(reportDefinition.GET, { days: 1 }, context);
  return {
    subject: solved ? t("over.subject", { subject }) : subject,
    summary: t(solved ? "over.limits" : "cases.limits.summary", values),
    effects: [
      { label: t("figures.signals"), value: values.count },
      { label: t("figures.networks"), value: values.networks },
    ],
    cause: {
      text: t("cause.limits", {
        limit: limitName(top?.kind ?? "", t),
        network: top?.network ?? "-",
      }),
      proof: [],
    },
    steps: solved
      ? []
      : [
          {
            title: t("steps.report.title"),
            effect: t("steps.report.effect"),
            command: report.command,
            link: { label: t("steps.report.link"), href: report.href },
          },
        ],
    ifNothing: solved ? "" : t("cases.limits.ifNothing"),
    details: [],
    tables: [
      {
        title: t("tables.networks"),
        columns: ["", t("tables.limit"), t("tables.count")],
        rows: facts.top.map(({ kind, network, events }) => [
          network ?? "-",
          limitName(kind, t),
          number.format(events),
        ]),
      },
    ],
  };
}

export const signupAlert = defineAlert({
  schema: signupAlertFactsSchema,
  tag: "unbottled",
  compose: (facts, context) => {
    const { t } = scopedTranslation.scopedT(context.locale);
    return facts.about === "wave"
      ? composeWave(facts, context, t)
      : composeLimits(facts, context, t);
  },
  /** The limits did their work. A wave still mails at once. */
  appOnly: ({ about }) => about === "limits",
  quietMinutes: ({ about }) =>
    about === "wave"
      ? 24 * 60
      : // Looked at once per cooldown while attempts keep coming.
        BURST_ALERT_COOLDOWN_HOURS * 60 + BURST_ALERT_WINDOW_MINUTES,
});
