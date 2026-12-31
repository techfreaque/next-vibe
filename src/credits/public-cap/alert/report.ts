import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { getDefaultTimezone } from "next-vibe/core/i18n/core/localization-utils";
import { LeadSourceDB } from "next-vibe/identity/lead/enum";
import { scopedTranslation as leadTranslation } from "next-vibe/identity/lead/i18n";
import { z } from "zod";

import {
  type AlertContext,
  type AlertReport,
  type AlertStep,
  defineAlert,
  toolCall,
} from "@/messenger/alert-cases/report";
import { getInternalMailModelName } from "@/messenger/internal-mail-model-name";

import wavesDefinition from "../../anti-farming/signup-waves/definition";
import capDefinition from "../definition";
import { scopedTranslation } from "./mail/i18n";

const HOUR_MS = 3_600_000;
/** The highest amount a mail recommends. More is the owner's decision. */
export const RECOMMENDED_CAP_LIMIT = 18_000;
/** From this much more than yesterday on, a figure counts as the cause. */
const NOTABLE_GROWTH = 1.15;

const groupSchema = z.object({
  kind: z.enum(["model", "country", "source", "network"]),
  id: z.string(),
  credits: z.number(),
  yesterdayCredits: z.number(),
});

export const freePoolFactsSchema = z.object({
  state: z.enum(["runs-out", "used-up", "fine"]),
  at: z.iso.datetime(),
  resetsAt: z.iso.datetime(),
  runsOutAt: z.iso.datetime().nullable(),
  cap: z.number(),
  spent: z.number(),
  perHour: z.number(),
  usdPerCredit: z.number(),
  /** New people who got a first answer in an hour, over the last hours. */
  newPeoplePerHour: z.number(),
  newWithoutAnswer: z.number(),
  returningWaited: z.number(),
  /** Until the same time of the day, today and yesterday. */
  usage: z
    .object({
      today: z.number(),
      yesterday: z.number(),
      people: z.number(),
      yesterdayPeople: z.number(),
      signups: z.number(),
      yesterdaySignups: z.number(),
      groups: z.array(groupSchema),
    })
    .nullable(),
});

export type FreePoolFacts = z.infer<typeof freePoolFactsSchema>;
type Group = z.infer<typeof groupSchema>;

function groupName({ kind, id }: Group, locale: CountryLanguage): string {
  if (kind === "model") {
    return getInternalMailModelName(id) ?? id;
  }
  if (kind === "country") {
    const names = new Intl.DisplayNames(toIntlLocale(locale), {
      type: "region",
    });
    return names.of(id) ?? id;
  }
  if (kind === "source") {
    const source = LeadSourceDB.find((value) => value === id);
    return source ? leadTranslation.scopedT(locale).t(source) : id;
  }
  return `AS${id}`;
}

const growth = (group: Group): number => group.credits - group.yesterdayCredits;

/** Enough for the whole day at the speed of the last hours, in steps of 500. */
export function recommendedCap(facts: FreePoolFacts): number | null {
  const hours = (Date.parse(facts.resetsAt) - Date.parse(facts.at)) / HOUR_MS;
  const needed = Math.ceil((facts.spent + facts.perHour * hours) / 500) * 500;
  const cap = Math.min(RECOMMENDED_CAP_LIMIT, needed);
  return cap > facts.cap ? cap : null;
}

function compose(facts: FreePoolFacts, context: AlertContext): AlertReport {
  const { locale } = context;
  const { t } = scopedTranslation.scopedT(locale);
  const intl = toIntlLocale(locale);
  const whole = new Intl.NumberFormat(intl, { maximumFractionDigits: 0 });
  const short = new Intl.NumberFormat(intl, { maximumFractionDigits: 1 });
  const dollars = new Intl.NumberFormat(intl, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
  const clock = new Intl.DateTimeFormat(intl, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: getDefaultTimezone(locale),
    timeZoneName: "short",
  });
  const time = (iso: string): string => clock.format(new Date(iso));
  const { usage, cap, spent, state } = facts;
  const reset = time(facts.resetsAt);
  const used = { used: whole.format(spent), cap: whole.format(cap) };
  const missedHours = facts.runsOutAt
    ? (Date.parse(facts.resetsAt) - Date.parse(facts.runsOutAt)) / HOUR_MS
    : 0;
  const missed = Math.round(missedHours * facts.newPeoplePerHour);

  const grown =
    usage && usage.yesterday > 0
      ? usage.people > usage.yesterdayPeople * NOTABLE_GROWTH
        ? "people"
        : usage.people > 0 &&
            usage.yesterdayPeople > 0 &&
            usage.today / usage.people >
              (usage.yesterday / usage.yesterdayPeople) * NOTABLE_GROWTH
          ? "use"
          : "cap"
      : "unknown";
  const biggest = (usage?.groups ?? [])
    .filter((group) => growth(group) > 0)
    .toSorted((a, b) => growth(b) - growth(a))
    .slice(0, 3);
  const cause =
    grown === "people" && usage
      ? t("report.cause.people", {
          now: whole.format(usage.people),
          before: whole.format(usage.yesterdayPeople),
        })
      : grown === "use" && usage
        ? t("report.cause.use", {
            now: short.format(usage.today / usage.people),
            before: short.format(usage.yesterday / usage.yesterdayPeople),
          })
        : grown === "cap"
          ? t("report.cause.cap", { cap: used.cap })
          : t("report.cause.unknown");

  const nextCap = recommendedCap(facts);
  const lasts =
    nextCap !== null &&
    facts.perHour > 0 &&
    Date.parse(facts.at) + ((nextCap - spent) / facts.perHour) * HOUR_MS;
  const raise: AlertStep | null =
    nextCap === null
      ? null
      : ((): AlertStep => {
          const call = toolCall(
            capDefinition.POST,
            { capAmount: nextCap },
            context,
          );
          return {
            title: t("report.raise.title", { cap: whole.format(nextCap) }),
            effect: [
              t("report.raise.effect", {
                usd: dollars.format((nextCap - cap) * facts.usdPerCredit),
              }),
              lasts && lasts < Date.parse(facts.resetsAt)
                ? t("report.raise.short", {
                    time: clock.format(lasts),
                    limit: whole.format(RECOMMENDED_CAP_LIMIT),
                  })
                : t("report.raise.enough"),
            ].join(" "),
            undo: toolCall(capDefinition.POST, { capAmount: cap }, context)
              .command,
            command: call.command,
            link: { label: t("report.raise.link"), href: call.href },
          };
        })();
  const wavesCall = toolCall(
    wavesDefinition.POST,
    { dryRun: true, lookbackDays: 2 },
    context,
  );
  const waves: AlertStep | null =
    usage && usage.signups > usage.yesterdaySignups * NOTABLE_GROWTH
      ? {
          title: t("report.waves.title"),
          effect: t("report.waves.effect", {
            now: whole.format(usage.signups),
            before: whole.format(usage.yesterdaySignups),
          }),
          command: wavesCall.command,
          link: { label: t("report.waves.link"), href: wavesCall.href },
        }
      : null;
  const lookCall = toolCall(capDefinition.GET, {}, context);
  const look: AlertStep = {
    title: t("report.look.title"),
    effect: t("report.look.effect"),
    command: lookCall.command,
    link: { label: t("allowance"), href: lookCall.href },
  };
  const steps: AlertReport["steps"] =
    raise && waves
      ? [raise, waves, look]
      : raise
        ? [raise, look]
        : waves
          ? [waves, look]
          : [look];

  const solved = context.solvedAt !== null || state === "fine";
  return {
    subject: solved
      ? t("report.solved.subject")
      : state === "used-up"
        ? t("report.usedUp.subject", { reset })
        : missed > 0
          ? t("report.runsOut.subject", {
              time: time(facts.runsOutAt ?? facts.at),
              count: whole.format(missed),
            })
          : t("report.runsOut.subjectShort", {
              time: time(facts.runsOutAt ?? facts.at),
            }),
    summary: solved
      ? t("report.solved.summary", {
          ...used,
          count: whole.format(facts.newWithoutAnswer),
        })
      : state === "used-up"
        ? t("report.usedUp.summary", {
            cap: used.cap,
            time: time(facts.at),
            reset,
          })
        : t("report.runsOut.summary", {
            ...used,
            now: time(facts.at),
            time: time(facts.runsOutAt ?? facts.at),
            hours: short.format(missedHours),
            reset,
          }),
    effects: [
      {
        label: t("report.effects.without"),
        value: whole.format(facts.newWithoutAnswer),
      },
      {
        label: t("report.effects.waited"),
        value: whole.format(facts.returningWaited),
      },
      ...(usage
        ? [
            {
              label: t("report.effects.people"),
              value: whole.format(usage.people),
              normal: whole.format(usage.yesterdayPeople),
            },
            {
              label: t("report.effects.signups"),
              value: whole.format(usage.signups),
              normal: whole.format(usage.yesterdaySignups),
            },
          ]
        : []),
      {
        label: t("report.effects.cost"),
        value: dollars.format(spent * facts.usdPerCredit),
        ...(usage && usage.yesterday > 0
          ? { normal: dollars.format(usage.yesterday * facts.usdPerCredit) }
          : {}),
      },
    ],
    cause: {
      text: cause,
      proof: biggest.map((group) =>
        t("report.cause.group", {
          name: groupName(group, locale),
          now: whole.format(group.credits),
          before: whole.format(group.yesterdayCredits),
        }),
      ),
    },
    steps: solved ? [] : steps,
    ifNothing: solved
      ? ""
      : state === "used-up"
        ? t("report.usedUp.ifNothing", { reset })
        : t("report.runsOut.ifNothing", {
            time: time(facts.runsOutAt ?? facts.at),
            reset,
          }),
    details: [
      { label: t("pace"), value: whole.format(facts.perHour) },
      {
        label: t("report.effects.newPerHour"),
        value: short.format(facts.newPeoplePerHour),
      },
    ],
  };
}

export const freePoolAlert = defineAlert(freePoolFactsSchema, compose);
