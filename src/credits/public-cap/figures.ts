import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  countFigure,
  coveredDays,
  dateColumn,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type {
  SenseResult,
  SenseUnit,
} from "next-vibe/dataflow/views/contracts/schema";

import type {
  PublicCapGetRequestOutput,
  PublicCapGetResponseOutput,
} from "./definition";
import { type PublicCapT, scopedTranslation } from "./i18n";
import type { FreeTierStage } from "./pacing";

const KIND_KEYS = {
  lead: "get.lead",
  ip: "get.ip",
  "global-cap": "get.globalCap",
  "lead-cap": "get.leadCap",
  "ip-cap": "get.ipCap",
  "single-request": "get.singleRequest",
  taper: "get.taper",
  "newcomer-only": "get.newcomerOnly",
  "fail-closed": "get.failClosed",
  "pool-reserved": "get.poolReserved",
  "threshold-50": "get.threshold50",
  "threshold-80": "get.threshold80",
  "threshold-100": "get.threshold100",
  "high-demand-cap": "get.highDemandCap",
  "tier-limit": "get.tierLimit",
  "slot-full": "get.slotFull",
  "slot-step-full": "get.slotStepFull",
  "slot-reopen-wait": "get.slotReopenWait",
  "newcomers-first": "get.newcomersFirst",
  "plan-room": "get.planRoom",
  "plan-new-hour": "get.planNewHour",
  "plan-evening": "get.planEvening",
  "stage-prompt": "get.stagePrompt",
  "stage-limited": "get.stageLimited",
  "stage-slot-full": "get.stageSlotFull",
} as const;

const STAGE_LABEL_KEYS = {
  normal: "get.stages.normal",
  prompt: "get.stages.prompt",
  limited: "get.stages.limited",
  slotFull: "get.stages.slotFull",
  exhausted: "get.stages.exhausted",
} as const satisfies Record<FreeTierStage, string>;

function kindLabel(t: PublicCapT, kind: string): string {
  const key = Object.entries(KIND_KEYS).find(([k]) => k === kind)?.[1];
  return key ? t(key) : t("get.other");
}

/** Keys are lead ids or IP hashes: show a short, stable fragment, never the full id. */
function shortKey(key: string): string {
  return key.length > 10 ? `${key.slice(0, 8)}…` : key;
}

function pct(share: number): number {
  return share * 100;
}

const CREDIT_UNIT = { kind: "credits" } satisfies SenseUnit;

type FigureOutput = Pick<
  PublicCapGetResponseOutput,
  | "dailyBudget"
  | "allFreeUse"
  | "hourlyBudget"
  | "capStage"
  | "spentCredits"
  | "remainingCredits"
  | "visitorLimit"
  | "ipLimit"
  | "stageConversions"
  | "spenders"
  | "capEvents"
>;

export function publicCapFigures(
  cap: PublicCapGetResponseOutput,
  locale: CountryLanguage,
  figures?: readonly string[],
  range?: PublicCapGetRequestOutput["range"],
): FigureOutput {
  const { t } = scopedTranslation.scopedT(locale);
  const wants = (key: keyof FigureOutput): boolean => wantsFigure(figures, key);
  const credits = new Intl.NumberFormat(stableIntlLocale(locale), {
    maximumFractionDigits: 2,
  });
  const time = new Intl.DateTimeFormat(stableIntlLocale(locale), {
    dateStyle: "short",
    timeStyle: "short",
  });
  const hhmm = new Intl.DateTimeFormat(stableIntlLocale(locale), {
    timeStyle: "short",
    timeZone: "UTC",
  });
  const credit = (
    value: number,
    note?: string,
  ): Extract<SenseResult, { kind: "scalar" }> => ({
    ...countFigure(value, { note }),
    unit: CREDIT_UNIT,
  });
  const limits = cap.tierDailyLimits;
  const slot = t("get.slotTitle", {
    from: hhmm.format(new Date(new Date(cap.nextSlotAt).getTime() - 3_600_000)),
    to: hhmm.format(new Date(cap.nextSlotAt)),
  });
  return {
    dailyBudget: wants("dailyBudget")
      ? {
          kind: "goal",
          unit: CREDIT_UNIT,
          current: cap.spendToday,
          target: cap.freeUse.poolToday,
          note: t("get.resetAt", {
            time: time.format(new Date(cap.lastResetAt)),
          }),
        }
      : undefined,
    allFreeUse: wants("allFreeUse")
      ? {
          kind: "goal",
          unit: CREDIT_UNIT,
          current: cap.freeUse.total,
          target: cap.freeUse.ceiling,
          note: [
            t("get.freeUseSplit", {
              people: credits.format(cap.spendToday),
              buyers: credits.format(cap.freeUse.buyers),
            }),
            cap.freeUse.poolToday < cap.capAmount
              ? t("get.poolReduced", {
                  pool: credits.format(cap.freeUse.poolToday),
                  cap: credits.format(cap.capAmount),
                })
              : undefined,
          ]
            .filter(Boolean)
            .join(" · "),
        }
      : undefined,
    hourlyBudget: wants("hourlyBudget")
      ? cap.plan
        ? {
            kind: "goal",
            unit: CREDIT_UNIT,
            current: cap.plan.newPeopleHourSpend,
            target: cap.plan.newPeopleHourLimit,
            note: t("get.newPeopleHour"),
          }
        : {
            kind: "goal",
            unit: CREDIT_UNIT,
            current: cap.slotSpend,
            target: cap.slotAvailable,
            note: [
              `${slot} UTC`,
              t("get.slotUsed", {
                spend: credits.format(cap.slotSpend),
                available: credits.format(cap.slotAvailable),
                percent: credits.format(cap.slotPressurePercent),
              }),
              t("get.slotSplit", {
                budget: credits.format(cap.slotBudget),
                carry: credits.format(cap.slotCarryOver),
              }),
              t("get.slotRelease", {
                step: cap.slotReleaseStep.step,
                steps: cap.slotReleaseStep.steps,
                released: credits.format(cap.slotReleased),
                time: hhmm.format(new Date(cap.nextReleaseAt)),
              }),
            ].join(" · "),
          }
      : undefined,
    capStage: wants("capStage")
      ? {
          kind: "status",
          items: [
            {
              key: cap.stage,
              label: t(STAGE_LABEL_KEYS[cap.stage]),
              state:
                cap.capExceeded ||
                cap.stage === "exhausted" ||
                cap.stage === "slotFull"
                  ? "critical"
                  : cap.stage === "normal"
                    ? "ok"
                    : "warning",
              detail: [
                cap.capExceeded || cap.stage === "exhausted"
                  ? t("get.exceededHint")
                  : undefined,
                ...(cap.plan
                  ? [t("get.planHint", { percent: cap.plan.roomPercent })]
                  : [
                      t("get.stageHint", {
                        prompt: credits.format(pct(cap.stageThresholds.prompt)),
                        limited: credits.format(
                          pct(cap.stageThresholds.limited),
                        ),
                        full: credits.format(pct(cap.stageThresholds.slotFull)),
                      }),
                      cap.stageSwitchedAt
                        ? t("get.phaseSwitchedAt", {
                            time: time.format(new Date(cap.stageSwitchedAt)),
                          })
                        : undefined,
                      cap.newcomersFirst
                        ? t("get.newcomersFirstHint", {
                            credits: credits.format(cap.newcomersFirst.credits),
                            from: time.format(
                              new Date(cap.newcomersFirst.from),
                            ),
                            until: time.format(
                              new Date(cap.newcomersFirst.until),
                            ),
                          })
                        : undefined,
                    ]),
                t("get.tierLimitsHint", {
                  guest: credits.format(limits.guest),
                  account: credits.format(limits.account),
                  newsletter: credits.format(limits.accountNewsletter),
                }),
              ]
                .filter(Boolean)
                .join(" · "),
            },
          ],
        }
      : undefined,
    spentCredits: wants("spentCredits") ? credit(cap.spendToday) : undefined,
    remainingCredits: wants("remainingCredits")
      ? credit(cap.remainingToday)
      : undefined,
    visitorLimit: wants("visitorLimit")
      ? credit(cap.perLeadCap, t("get.perDayUnit"))
      : undefined,
    ipLimit: wants("ipLimit")
      ? credit(cap.perIpCap, t("get.perDayUnit"))
      : undefined,
    stageConversions: wants("stageConversions")
      ? {
          kind: "records",
          columns: [
            textColumn("stage", t("get.funnelCols.stage")),
            numberColumn("visitors", t("get.funnelCols.visitors")),
            numberColumn("clicked", t("get.funnelCols.clicked")),
            numberColumn("dismissed", t("get.funnelCols.dismissed")),
            textColumn("notify", t("get.funnelCols.notify")),
            numberColumn("signups", t("get.funnelCols.signups")),
            numberColumn("newsletter", t("get.funnelCols.newsletter")),
            numberColumn("checkouts", t("get.funnelCols.checkouts")),
          ],
          rows: cap.funnel.map((row) => ({
            key: row.stage,
            cells: {
              stage: t(STAGE_LABEL_KEYS[row.stage]),
              visitors: row.visitors,
              clicked: row.clicked,
              dismissed: row.dismissed,
              notify:
                row.notifySent > 0
                  ? `${credits.format(row.notifyRequests)} (${credits.format(row.notifySent)})`
                  : credits.format(row.notifyRequests),
              signups: row.signups,
              newsletter: row.newsletterConfirmations,
              checkouts: row.checkouts,
            },
          })),
          filteredTotal: cap.funnel.length,
          nextCursor: null,
          range: range && coveredDays(range),
          note: t("get.funnelHint"),
        }
      : undefined,
    spenders: wants("spenders")
      ? {
          kind: "records",
          columns: [
            textColumn("spender", t("get.topSpenders.content")),
            numberColumn("spend", t("get.spendToday.content"), CREDIT_UNIT),
          ],
          rows: cap.topSpenders.map(({ kind, key, spend }, index) => ({
            key: String(index),
            cells: {
              spender: `${kindLabel(t, kind)} · ${shortKey(key)}`,
              spend,
            },
          })),
          filteredTotal: cap.topSpenders.length,
          nextCursor: null,
        }
      : undefined,
    capEvents: wants("capEvents")
      ? {
          kind: "records",
          columns: [
            textColumn("event", t("get.recentEvents.content")),
            dateColumn("at", t("get.stageSwitchedAt.content")),
            numberColumn("cost", t("get.spendToday.content"), CREDIT_UNIT),
          ],
          rows: cap.recentEvents.map(
            ({ kind, model, cost, createdAt }, index) => ({
              key: String(index),
              cells: {
                event: [kindLabel(t, kind), model].filter(Boolean).join(" · "),
                at: new Date(createdAt).toISOString(),
                cost,
              },
            }),
          ),
          filteredTotal: cap.recentEvents.length,
          nextCursor: null,
        }
      : undefined,
  };
}
