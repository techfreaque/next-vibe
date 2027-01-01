import "server-only";

import {
  envAvailability,
  PROVIDER_SETUP_INSTRUCTIONS,
} from "next-vibe/agent/availability/env-availability";
import { allModelDefinitions } from "next-vibe/agent/models/all-models";
import {
  ApiProvider,
  apiProviderDisplayNames,
  isApiProviderAvailable,
} from "next-vibe/agent/models/models";
import errorLogsDefinition from "next-vibe/logger/error-monitor/logs/definition";

import { financeEnv } from "@/finance/env";
import { PROVIDER_ADAPTERS } from "@/finance/sources/providers";
import { alertFormats } from "@/messenger/alert-cases/format";
import {
  type AlertContext,
  type AlertReport,
  type AlertStep,
  defineAlert,
  toolCall,
} from "@/messenger/alert-cases/report";

import { PROVIDER_OUTAGE_WINDOW_HOURS } from "./config";
import { type ModelAlertFacts, modelAlertFactsSchema } from "./facts";
import { type ModelAlertT, scopedTranslation } from "./i18n";

/** Nobody may ask for the model again for hours, so silence proves little. */
const OUTAGE_QUIET_HOURS = 24;
/** The route is tried again every few minutes while people ask for it. */
const EMPTY_QUIET_HOURS = 6;

const REASONS = {
  concurrency: "cause.concurrency",
  context: "cause.context",
  worker: "cause.worker",
  stream: "cause.stream",
} as const;

function failureReason(
  reason: string,
  provider: string,
  t: ModelAlertT,
): string {
  const key = Object.entries(REASONS).find(([name]) => name === reason)?.[1];
  return t(key ?? "cause.http", { provider, status: reason });
}

function accountLink(
  provider: ApiProvider,
  t: ModelAlertT,
): Pick<AlertStep, "link"> {
  const href =
    provider === ApiProvider.COMPUTE_CHEAP
      ? PROVIDER_SETUP_INSTRUCTIONS.computeCheap.url
      : PROVIDER_ADAPTERS.find(({ apiProviders }) =>
          apiProviders.includes(provider),
        )?.account.url;
  return href
    ? {
        link: {
          label: t("steps.provider.link", {
            provider: apiProviderDisplayNames[provider],
          }),
          href,
        },
      }
    : {};
}

/** Who else serves the model here, from the model list. */
function otherProviders(model: string, provider: ApiProvider): string[] {
  const definition = allModelDefinitions.find(({ providers }) => {
    const ids: string[] = providers.map(({ id }) => id);
    return ids.includes(model);
  });
  return [
    ...new Set(
      (definition?.enabled === false ? [] : (definition?.providers ?? []))
        .filter(
          (route) =>
            route.adminOnly !== true &&
            apiProviderDisplayNames[route.apiProvider] !==
              apiProviderDisplayNames[provider] &&
            isApiProviderAvailable(route.apiProvider, envAvailability),
        )
        .map(({ apiProvider }) => apiProviderDisplayNames[apiProvider]),
    ),
  ];
}

function compose(facts: ModelAlertFacts, context: AlertContext): AlertReport {
  const { t } = scopedTranslation.scopedT(context.locale);
  const { usd, number, percent, duration } = alertFormats(context.locale);
  const provider = apiProviderDisplayNames[facts.provider];
  const account = accountLink(facts.provider, t);
  const report = ((): AlertReport & { over: string } => {
    switch (facts.about) {
      case "outage": {
        const { model } = facts;
        const names = otherProviders(model, facts.provider);
        const values = {
          model,
          provider,
          count: number.format(facts.failures),
          hours: duration(PROVIDER_OUTAGE_WINDOW_HOURS),
          others: names.length
            ? t("others.some", { names: names.join(", ") })
            : t("others.none"),
        };
        const errors = toolCall(
          errorLogsDefinition.GET,
          { search: model },
          context,
        );
        return {
          subject: t("cases.outage.subject", values),
          summary: t("cases.outage.summary", values),
          effects: [{ label: t("figures.failed"), value: values.count }],
          cause: {
            text: failureReason(facts.reason, provider, t),
            proof: [],
          },
          steps: [
            {
              title: t("steps.errors.title"),
              effect: t("steps.errors.effect"),
              command: errors.command,
              link: { label: t("steps.errors.link"), href: errors.href },
            },
            {
              title: t("steps.provider.title", values),
              effect: t("steps.provider.effect"),
              ...account,
            },
            {
              title: t("steps.off.title", values),
              effect: t("steps.off.effect"),
              undo: t("steps.off.undo"),
            },
          ],
          ifNothing: t(
            names.length ? "ifNothing.some" : "ifNothing.none",
            values,
          ),
          details: [
            { label: t("figures.route"), value: `${facts.provider}/${model}` },
          ],
          over: t(facts.answered ? "over.outage" : "over.unused", {
            ...values,
            hours: duration(OUTAGE_QUIET_HOURS),
          }),
        };
      }
      case "cap": {
        const spent = usd.format(facts.spentUsd);
        const cap = facts.capUsd === null ? null : usd.format(facts.capUsd);
        const values = {
          provider,
          spent,
          cap: cap ?? "",
          percent: facts.capUsd
            ? percent.format(facts.spentUsd / facts.capUsd)
            : "",
        };
        const about = facts.hit ? "cap" : "near";
        return {
          subject: t(`cases.${about}.subject`, values),
          summary: t(`cases.${about}.summary`, values),
          effects: [
            { label: t("figures.spent"), value: spent },
            ...(cap ? [{ label: t("figures.cap"), value: cap }] : []),
          ],
          cause: { text: t("cause.cap", values), proof: [] },
          steps: [
            {
              title: t("steps.raise.title"),
              effect: t("steps.raise.effect", values),
              ...account,
            },
          ],
          ifNothing: t("ifNothing.cap", values),
          details: [],
          over: t("over.cap"),
        };
      }
      case "empty":
        break;
    }
    return {
      subject: t("cases.empty.subject", { provider }),
      summary: t("cases.empty.summary", { provider }),
      effects: [],
      cause: { text: t("cause.empty", { provider }), proof: [] },
      steps: [
        {
          title: t("steps.topUp.title", { provider }),
          effect: t("steps.topUp.effect"),
          ...account,
        },
      ],
      ifNothing: t("ifNothing.empty", { provider }),
      details: [],
      over: t("over.empty", {
        provider,
        hours: duration(EMPTY_QUIET_HOURS),
      }),
    };
  })();
  const { over, ...open } = report;
  return context.solvedAt === null
    ? open
    : {
        ...open,
        subject: t("over.subject", { subject: open.subject }),
        summary: over,
        effects: [],
        steps: [],
        ifNothing: "",
      };
}

const QUIET_MINUTES: Record<ModelAlertFacts["about"], number> = {
  outage: OUTAGE_QUIET_HOURS * 60,
  // The key names the day, and the limit counts anew after it.
  cap: 24 * 60,
  empty: EMPTY_QUIET_HOURS * 60,
};

export const modelAlert = defineAlert({
  schema: modelAlertFactsSchema,
  tag: "unbottled",
  compose,
  quietMinutes: ({ about }) => QUIET_MINUTES[about],
  // Money that runs out also reaches the owner, as every low balance does.
  alsoTo: ({ about }) =>
    about === "empty"
      ? financeEnv.LOW_BALANCE_ALERT_EXTRA_TO.split(",")
          .map((address) => address.trim())
          .filter(Boolean)
      : [],
});
