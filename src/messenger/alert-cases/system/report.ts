import "server-only";

import { and, gte, lt } from "drizzle-orm";
import { db } from "next-vibe/database";
import {
  CUT_TOGETHER,
  type SystemAlertFacts,
  systemAlertFactsSchema,
} from "next-vibe/logger/error-monitor/alert/facts";
import { countOpenErrors } from "next-vibe/logger/error-monitor/alert/state";
import errorLogsDefinition from "next-vibe/logger/error-monitor/logs/definition";
import { ErrorLogSort } from "next-vibe/logger/error-monitor/logs/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import taskExecuteDefinition from "next-vibe/tasks/execute/definition";
import pulseExecuteDefinition from "next-vibe/tasks/pulse/execute/definition";
import pulseStatusDefinition from "next-vibe/tasks/pulse/status/definition";

import { growthVisits } from "@/leads/growth/db";
import { MailListFolder } from "@/messenger/system-mailbox/enum";
import inboxDefinition from "@/messenger/system-mailbox/inbox/definition";

import { alertFormats } from "../format";
import {
  type AlertContext,
  type AlertFigure,
  type AlertReport,
  type AlertStep,
  defineAlert,
  toolCall,
} from "../report";
import { scopedTranslation, type SystemAlertT } from "./i18n";

/** A restart this close to the trouble explains it. */
const RESTART_EXPLAINS_MS = 90 * 60_000;
/** Microsoft names this form in its refusals. Others have no public one. */
const DELIST_FORMS: Record<string, string> = {
  "outlook.com": "https://olcsupport.office.com/",
};

const REPAIRS: Record<
  string,
  | "repairs.chunkReload"
  | "repairs.fetchRequest"
  | "repairs.fetchBrowser"
  | "repairs.fetchStatusless"
  | "repairs.live"
> = {
  [OperationalOutcome.CHUNK_RELOAD]: "repairs.chunkReload",
  [OperationalOutcome.FETCH_REQUEST]: "repairs.fetchRequest",
  [OperationalOutcome.FETCH_BROWSER]: "repairs.fetchBrowser",
  [OperationalOutcome.FETCH_STATUSLESS_PAGE]: "repairs.fetchStatusless",
  [OperationalOutcome.WS_REPLAY_RESTORED]: "repairs.live",
};

/** Lost live connections as a mail lists them: what we did first. */
const LOSS_LABELS = [
  "closed",
  "refused",
  "unanswered",
  "together",
  "release",
  "line",
  "visitor",
  "unknown",
] as const;
type LossLabel = (typeof LOSS_LABELS)[number];

const OWN_LOSSES: Record<
  string,
  "closed" | "refused" | "unanswered" | "together"
> = {
  "server-refused": "refused",
  "subscriptions-unanswered": "unanswered",
  [CUT_TOGETHER]: "together",
};

/** How busy the site was: a busy hour loses more connections. */
async function visitsInHour(hour: Date): Promise<number> {
  return await db.$count(
    growthVisits,
    and(
      gte(growthVisits.visitedAt, hour),
      lt(growthVisits.visitedAt, new Date(hour.getTime() + 60 * 60_000)),
    ),
  );
}

/** What a case says beyond its fixed texts. */
interface CaseParts {
  values: Record<string, string>;
  effects: AlertFigure[];
  cause: string;
  causeCounted?: boolean;
  steps: AlertStep[];
  tables?: AlertReport["tables"];
}

/**
 * Browsers and other servers write into messages, so a mail shows only the
 * part our own code put in brackets at the front.
 */
function errorName(message: string, t: SystemAlertT): string {
  const isClient = message.startsWith("[client]");
  const name = /^(?:\[client\]\s*)?\[([\w .-]{2,40})\]/.exec(message)?.[1];
  const area = t(isClient ? "area.client" : "area.server");
  return name && name !== "client" ? t("area.named", { area, name }) : area;
}

async function caseParts(
  facts: SystemAlertFacts,
  context: AlertContext,
  t: SystemAlertT,
): Promise<CaseParts> {
  const { number, percent, time, clock, day, duration } = alertFormats(
    context.locale,
  );
  const at = (value: string): string => time.format(new Date(value));
  const atClock = (value: string): string => clock.format(new Date(value));
  const newest = ((): AlertStep => {
    const call = toolCall(
      errorLogsDefinition.GET,
      { sort: ErrorLogSort.FIRST_SEEN },
      context,
    );
    return {
      title: t("steps.newest.title"),
      effect: t("steps.newest.effect"),
      command: call.command,
      link: { label: t("steps.newest.link"), href: call.href },
    };
  })();

  switch (facts.about) {
    case "errors": {
      const [top] = facts.top;
      const fingerprint = top?.fingerprint ?? "";
      const look = toolCall(errorLogsDefinition.GET, { fingerprint }, context);
      const close = toolCall(
        errorLogsDefinition.PATCH,
        {
          fingerprint,
          resolved: true,
          resolutionNote: t("steps.close.note"),
        },
        context,
      );
      return {
        values: {
          count: number.format(facts.open),
          fresh: number.format(facts.fresh),
          before: number.format(facts.freshBefore),
          hits: number.format(facts.hits),
        },
        effects: [
          { label: t("figures.open"), value: number.format(facts.open) },
          {
            label: t("figures.fresh"),
            value: number.format(facts.fresh),
          },
          { label: t("figures.hits"), value: number.format(facts.hits) },
        ],
        cause: t("cases.errors.cause", {
          share: percent.format((top?.hits ?? 0) / Math.max(1, facts.hits)),
          name: errorName(top?.message ?? "", t),
        }),
        steps: [
          {
            title: t("steps.topError.title"),
            effect: t("steps.topError.effect"),
            command: look.command,
            link: { label: t("steps.topError.link"), href: look.href },
          },
          newest,
          {
            title: t("steps.close.title"),
            effect: t("steps.close.effect"),
            undo: t("steps.close.undo"),
            command: close.command,
            link: { label: t("steps.close.link"), href: close.href },
          },
        ],
        tables: [
          {
            title: t("tables.errors"),
            columns: [
              "",
              t("tables.hits"),
              t("tables.firstSeen"),
              t("tables.lastSeen"),
              t("tables.id"),
            ],
            rows: facts.top.map((group) => [
              errorName(group.message, t),
              number.format(group.hits),
              at(group.firstSeen),
              at(group.lastSeen),
              group.fingerprint,
            ]),
          },
        ],
      };
    }
    case "recovery": {
      const total = facts.repairs.reduce((sum, { count }) => sum + count, 0);
      const average = facts.repairs.reduce(
        (sum, { perHour }) => sum + perHour,
        0,
      );
      const hour = new Date(facts.hour).getTime();
      const started = new Date(facts.startedAt).getTime();
      const released =
        started > hour - RESTART_EXPLAINS_MS &&
        started < hour + RESTART_EXPLAINS_MS;
      return {
        values: {
          count: number.format(total),
          average: number.format(average),
          time: atClock(facts.hour),
        },
        effects: facts.repairs.map(({ name, count }) => {
          const key = REPAIRS[name];
          return {
            label: key ? t(key) : name,
            value: number.format(count),
          };
        }),
        cause: t(released ? "cause.restart" : "cause.noRestart", {
          restart: released ? atClock(facts.startedAt) : at(facts.startedAt),
        }),
        causeCounted: !released,
        steps: [newest],
      };
    }
    case "connections": {
      const { opened, lost, pages } = facts;
      const sum = (rows: typeof lost): number =>
        rows.reduce((total, { count }) => total + count, 0);
      const share = (count: number): string =>
        percent.format(count / Math.max(1, opened));
      const counted = (count: number): string =>
        `${number.format(count)} (${share(count)})`;
      const ours = lost.filter(({ side }) => side === "ours");
      const rows = new Map<LossLabel, number>();
      for (const { cause, side, count } of lost) {
        const label = side === "ours" ? (OWN_LOSSES[cause] ?? "closed") : side;
        rows.set(label, (rows.get(label) ?? 0) + count);
      }
      const [worst] = ours;
      return {
        values: {
          time: atClock(facts.hour),
          opened: number.format(opened),
          lost: number.format(sum(lost)),
          share: share(sum(lost)),
          pages: number.format(pages),
          ours: number.format(sum(ours)),
        },
        effects: [
          ...LOSS_LABELS.flatMap((label) => {
            const count = rows.get(label);
            return count
              ? [{ label: t(`connections.${label}`), value: counted(count) }]
              : [];
          }),
          {
            label: t("connections.visits"),
            value: number.format(await visitsInHour(new Date(facts.hour))),
          },
        ],
        cause: worst
          ? t("cause.connectionsOurs", {
              name: t(`connections.${OWN_LOSSES[worst.cause] ?? "closed"}`),
              count: number.format(worst.count),
            })
          : t("cause.connectionsOutside"),
        causeCounted: true,
        steps: [newest],
      };
    }
    case "scheduler": {
      const restarted = facts.startedAt > facts.lastStart;
      const pulse = toolCall(pulseExecuteDefinition.POST, {}, context);
      const status = toolCall(pulseStatusDefinition.GET, {}, context);
      return {
        values: {
          time: atClock(facts.lastStart),
          lasts: duration(
            (new Date(facts.at).getTime() -
              new Date(facts.lastStart).getTime()) /
              3_600_000,
          ),
          standby: facts.standbyStart
            ? t("standby.runs", { time: atClock(facts.standbyStart) })
            : t("standby.silent"),
        },
        effects: [
          { label: t("figures.lastStart"), value: at(facts.lastStart) },
        ],
        cause: restarted
          ? t("cause.schedulerRestart", { restart: atClock(facts.startedAt) })
          : t("cause.schedulerHangs", { restart: at(facts.startedAt) }),
        steps: [
          {
            title: t("steps.pulse.title"),
            effect: t("steps.pulse.effect"),
            command: pulse.command,
            link: { label: t("steps.pulse.link"), href: pulse.href },
          },
          {
            title: t("steps.status.title"),
            effect: t("steps.status.effect"),
            command: status.command,
            link: { label: t("steps.status.link"), href: status.href },
          },
        ],
      };
    }
    case "missed": {
      const taskIds = [...new Set(facts.tasks.map(({ taskId }) => taskId))];
      return {
        values: {
          count: number.format(facts.tasks.length),
          day: day(facts.tasks[0]?.due ?? context.openedAt.toISOString()),
        },
        effects: [
          {
            label: t("figures.missed"),
            value: number.format(facts.tasks.length),
          },
        ],
        cause: t("cases.missed.cause"),
        steps: taskIds.slice(0, 3).map((taskId) => {
          const call = toolCall(
            taskExecuteDefinition.POST,
            { taskId },
            context,
          );
          return {
            title: t("steps.runTask.title", { task: taskId }),
            effect: t("steps.runTask.effect"),
            command: call.command,
            link: { label: t("steps.runTask.link"), href: call.href },
          };
        }),
        tables: [
          {
            title: t("tables.tasks"),
            columns: ["", t("tables.due")],
            rows: facts.tasks.map(({ taskId, due }) => [taskId, at(due)]),
          },
        ],
      };
    }
    case "mail":
      break;
  }
  const { provider, code } = facts;
  const bounces = toolCall(
    inboxDefinition.GET,
    { folder: MailListFolder.INBOX, search: "mailer-daemon" },
    context,
  );
  const form = facts.blocked ? DELIST_FORMS[provider] : undefined;
  return {
    values: {
      provider,
      count: number.format(facts.people),
      since: at(facts.since),
    },
    effects: [
      { label: t("figures.affected"), value: number.format(facts.people) },
    ],
    cause: t(facts.blocked ? "cause.blocked" : "cause.refused", {
      provider,
      code,
    }),
    steps: [
      {
        title: t("steps.bounces.title"),
        effect: t("steps.bounces.effect", { provider }),
        command: bounces.command,
        link: { label: t("steps.bounces.link"), href: bounces.href },
      },
      ...(form
        ? [
            {
              title: t("steps.delist.title", { provider }),
              effect: t("steps.delist.effect"),
              link: { label: t("steps.delist.link"), href: form },
            },
          ]
        : []),
    ],
  };
}

async function compose(
  facts: SystemAlertFacts,
  context: AlertContext,
): Promise<AlertReport> {
  const { t } = scopedTranslation.scopedT(context.locale);
  const { values, effects, steps, tables, ...parts } = await caseParts(
    facts,
    context,
    t,
  );
  const cause = {
    text: parts.cause,
    proof: [],
    counted: parts.causeCounted,
  };
  // The second server does the work: nothing stands still.
  const about =
    facts.about === "scheduler" && facts.standbyStart
      ? "covered"
      : facts.about === "connections" &&
          !facts.lost.some(({ side }) => side === "ours")
        ? "connectionsOutside"
        : facts.about;
  const subject = t(`cases.${about}.subject`, values);
  if (context.solvedAt !== null && facts.about !== "missed") {
    const { number } = alertFormats(context.locale);
    return {
      subject:
        facts.about === "errors"
          ? t("over.errors", { count: number.format(await countOpenErrors()) })
          : t("over.subject", { subject }),
      summary: t("over.summary"),
      effects: [],
      cause,
      steps: [],
      ifNothing: "",
      details: [],
    };
  }
  return {
    subject,
    summary: t(`cases.${facts.about}.summary`, values),
    effects,
    cause,
    steps,
    ifNothing: t(`cases.${about}.ifNothing`, values),
    details: [],
    tables,
  };
}

const QUIET_MINUTES: Record<SystemAlertFacts["about"], number> = {
  errors: Number.POSITIVE_INFINITY,
  // Counted once an hour, for the hour before.
  recovery: 150,
  connections: 150,
  // Checked every minute.
  scheduler: 5,
  missed: 0,
  // A provider lifts a block after days, and not every day sees a mail there.
  mail: 72 * 60,
};

export const systemAlert = defineAlert({
  schema: systemAlertFactsSchema,
  tag: "unbottled",
  compose,
  isOver: async (facts) =>
    facts.about === "errors" && (await countOpenErrors()) < facts.calmBelow,
  quietMinutes: ({ about }) => QUIET_MINUTES[about],
});
