import "server-only";

import {
  and,
  asc,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  isNull,
  sql,
} from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { conversionMailRecipients } from "@/leads/growth/conversion-mail/recipients";

import { getInternalMailLocale } from "../internal-mail-locale";
import {
  isProductionMailer,
  type PlatformMailInput,
  type PlatformMailResult,
  sendViaPlatformMailer,
} from "../system-mailbox/platform-send";
import type { AlertCasesCheckResponseOutput } from "./check/definition";
import { alertCaseEvents, alertCases, type AlertFacts } from "./db";
import type {
  AlertCaseCloseRequestOutput,
  AlertCaseCloseResponseOutput,
  AlertCasesRequestOutput,
  AlertCasesResponseOutput,
} from "./definition";
import {
  AlertCaseEvent,
  AlertCaseState,
  AlertKindDB,
  type AlertKindValue,
} from "./enum";
import type { AlertCasesT } from "./i18n";
import { alertComposer } from "./kinds";
import { renderAlertMail } from "./mail";

const MINUTE_MS = 60_000;

type CaseRow = typeof alertCases.$inferSelect;
type EventRow = typeof alertCaseEvents.$inferSelect;

export interface AlertSignal {
  kind: typeof AlertKindValue;
  /** One open case per kind and key. */
  key: string;
  /** Rises when it gets worse. */
  severity: number;
  /** A stable word for each cause. A new one is news. */
  causes: readonly string[];
  facts: AlertFacts;
}

/**
 * What came of a signal: told now, waiting for the next check, in the app only,
 * or no news.
 */
export type AlertRaised = "mailed" | "waiting" | "shown" | "known";

/** News older than this is no mail any more. */
const UNSENT_DAYS = 7;

/**
 * During a release the newer node opens cases of kinds the older one cannot
 * write about. Those stay with the newer node.
 */
const inThisBuild = inArray(alertCases.kind, AlertKindDB);

/** What a person decided holds this long for the same cause. */
const DECIDED_MS = 24 * 60 * MINUTE_MS;

export class AlertCasesRepository {
  /** Replaced in tests, so that no test reaches a mail server. */
  static deps = {
    mails: isProductionMailer,
    send: (
      input: PlatformMailInput,
      logger: EndpointLogger,
      locale: CountryLanguage,
    ): Promise<PlatformMailResult> =>
      sendViaPlatformMailer(input, logger, locale),
  };

  /**
   * Record what a check found. A mail goes out when the case is new, got worse
   * or has a new cause. Otherwise only the stored facts change.
   */
  static async raise(
    signal: AlertSignal,
    logger: EndpointLogger,
    now = new Date(),
    /** "next-check" when a record the mail shows is not stored yet. */
    mail: "now" | "next-check" = "now",
  ): Promise<AlertRaised> {
    const { kind, key, severity, causes, facts } = signal;
    const composer = await alertComposer(kind);
    const over = await composer.isOver(facts, now, now);
    const raised = await db.transaction(async (tx) => {
      const [decided] = await tx
        .select({ causes: alertCases.causes })
        .from(alertCases)
        .innerJoin(alertCaseEvents, eq(alertCaseEvents.caseId, alertCases.id))
        .where(
          and(
            eq(alertCases.kind, kind),
            eq(alertCases.caseKey, key),
            gte(alertCases.severity, severity),
            gte(alertCases.solvedAt, new Date(now.getTime() - DECIDED_MS)),
            isNotNull(alertCaseEvents.note),
          ),
        )
        .orderBy(desc(alertCases.solvedAt))
        .limit(1);
      if (decided && causes.every((cause) => decided.causes.includes(cause))) {
        return null;
      }
      await tx
        .insert(alertCases)
        .values({
          kind,
          caseKey: key,
          severity,
          causes: [],
          facts,
          openedAt: now,
          seenAt: now,
        })
        .onConflictDoNothing();
      const [row] = await tx
        .select()
        .from(alertCases)
        .where(this.isOpen(kind, key))
        .for("update");
      if (!row) {
        return null;
      }
      const event =
        row.causes.length === 0
          ? AlertCaseEvent.OPENED
          : severity > row.severity
            ? AlertCaseEvent.WORSE
            : causes.every((cause) => row.causes.includes(cause))
              ? null
              : AlertCaseEvent.NEW_CAUSE;
      await tx
        .update(alertCases)
        .set({
          severity: Math.max(severity, row.severity),
          causes: [...new Set([...row.causes, ...causes])],
          facts,
          seenAt: now,
          calmSince: null,
        })
        .where(eq(alertCases.id, row.id));
      if (event) {
        await tx
          .insert(alertCaseEvents)
          .values({ caseId: row.id, event, facts, at: now });
      }
      // Told in the same mail: it happened and nothing is left to do.
      if (over) {
        await tx
          .update(alertCases)
          .set({ state: AlertCaseState.SOLVED, solvedAt: now })
          .where(eq(alertCases.id, row.id));
      }
      return { caseId: row.id, news: event !== null };
    });
    if (!raised) {
      return "known";
    }
    // A repeat also sends what an earlier mail server problem put off.
    if (mail === "now" && (await this.deliver(raised.caseId, logger, now))) {
      return "mailed";
    }
    if (!raised.news) {
      return "known";
    }
    return composer.appOnly(facts) ? "shown" : "waiting";
  }

  /**
   * A check found nothing wrong. The case ends once that held for `calmMinutes`,
   * so that a value around its limit is one case and not ten.
   */
  static async calm(
    {
      kind,
      key,
      facts,
      calmMinutes,
    }: Pick<AlertSignal, "kind" | "key"> & {
      /** The healthy state. Without it the last facts stay. */
      facts?: AlertFacts;
      calmMinutes: number;
    },
    logger: EndpointLogger,
    now = new Date(),
  ): Promise<void> {
    const solvedId = await db.transaction(async (tx) => {
      const [row] = await tx
        .select()
        .from(alertCases)
        .where(this.isOpen(kind, key))
        .for("update");
      if (!row) {
        return null;
      }
      const since = row.calmSince ?? now;
      const solved = now.getTime() - since.getTime() >= calmMinutes * MINUTE_MS;
      await tx
        .update(alertCases)
        .set({
          calmSince: since,
          ...(facts && { facts }),
          ...(solved && { state: AlertCaseState.SOLVED, solvedAt: now }),
        })
        .where(eq(alertCases.id, row.id));
      if (!solved) {
        return null;
      }
      await tx.insert(alertCaseEvents).values({
        caseId: row.id,
        event: AlertCaseEvent.SOLVED,
        facts: facts ?? row.facts,
        at: now,
      });
      return row.id;
    });
    if (solvedId) {
      await this.deliver(solvedId, logger, now);
    }
  }

  /** Ends an open case. False when it was over already. */
  private static async solve(
    id: string,
    note: string | null,
    now: Date,
  ): Promise<boolean> {
    return await db.transaction(async (tx) => {
      const [row] = await tx
        .update(alertCases)
        .set({ state: AlertCaseState.SOLVED, solvedAt: now })
        .where(and(eq(alertCases.id, id), isNull(alertCases.solvedAt)))
        .returning({ facts: alertCases.facts });
      if (!row) {
        return false;
      }
      await tx.insert(alertCaseEvents).values({
        caseId: id,
        event: AlertCaseEvent.SOLVED,
        facts: row.facts,
        note,
        at: now,
      });
      return true;
    });
  }

  /** A person decided. */
  static async close(
    { id, note }: AlertCaseCloseRequestOutput,
    logger: EndpointLogger,
    t: AlertCasesT,
    now = new Date(),
  ): Promise<ResponseType<AlertCaseCloseResponseOutput>> {
    try {
      if (!(await this.solve(id, note, now))) {
        return fail({
          message: t("close.gone"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      await this.deliver(id, logger, now);
      return success({ closed: true });
    } catch (error) {
      logger.error("Alert case could not be closed", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Ends the cases that are over and sends the mails that did not leave. */
  static async check(
    logger: EndpointLogger,
    t: AlertCasesT,
    now = new Date(),
  ): Promise<ResponseType<AlertCasesCheckResponseOutput>> {
    try {
      const open = await db
        .select()
        .from(alertCases)
        .where(and(isNull(alertCases.solvedAt), inThisBuild));
      let closed = 0;
      for (const { id, kind, facts, seenAt } of open) {
        const composer = await alertComposer(kind);
        if (
          (await composer.isOver(facts, seenAt, now)) &&
          (await this.solve(id, null, now))
        ) {
          closed += 1;
        }
      }
      const waiting = await db
        .selectDistinct({ caseId: alertCaseEvents.caseId })
        .from(alertCaseEvents)
        .innerJoin(alertCases, eq(alertCases.id, alertCaseEvents.caseId))
        .where(
          and(
            inThisBuild,
            isNull(alertCaseEvents.mailedAt),
            gte(
              alertCaseEvents.at,
              new Date(now.getTime() - UNSENT_DAYS * 24 * 60 * MINUTE_MS),
            ),
          ),
        );
      for (const { caseId } of waiting) {
        await this.deliver(caseId, logger, now);
      }
      return success({ closed, waiting: waiting.length });
    } catch (error) {
      logger.error("Alert cases could not be checked", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** The keys of a kind that wait for `calm`. */
  static async openKeys(kind: typeof AlertKindValue): Promise<string[]> {
    const rows = await db
      .select({ key: alertCases.caseKey })
      .from(alertCases)
      .where(and(eq(alertCases.kind, kind), isNull(alertCases.solvedAt)));
    return rows.map(({ key }) => key);
  }

  private static isOpen(
    kind: typeof AlertKindValue,
    key: string,
  ): ReturnType<typeof and> {
    return and(
      eq(alertCases.kind, kind),
      eq(alertCases.caseKey, key),
      isNull(alertCases.solvedAt),
    );
  }

  /** True when a mail left. */
  private static async deliver(
    id: string,
    logger: EndpointLogger,
    now: Date,
  ): Promise<boolean> {
    const [to, ccEmail] = conversionMailRecipients();
    if (!to || !this.deps.mails()) {
      return false;
    }
    const [row] = await db
      .select()
      .from(alertCases)
      .where(eq(alertCases.id, id));
    if (!row) {
      return false;
    }
    const composer = await alertComposer(row.kind);
    const unsent = await db
      .select({ facts: alertCaseEvents.facts })
      .from(alertCaseEvents)
      .where(
        and(
          eq(alertCaseEvents.caseId, row.id),
          isNull(alertCaseEvents.mailedAt),
        ),
      );
    // Who got a mail about a case also hears that it is over.
    if (
      !(row.solvedAt && row.rootMessageId) &&
      unsent.every(({ facts }) => composer.appOnly(facts))
    ) {
      return false;
    }
    // Claimed before the send: a mail that may have gone out never goes twice,
    // whichever server or restart comes next.
    const claimed = await db
      .update(alertCaseEvents)
      .set({ mailedAt: now })
      .where(
        and(
          eq(alertCaseEvents.caseId, row.id),
          isNull(alertCaseEvents.mailedAt),
        ),
      )
      .returning();
    const latest = claimed.toSorted(
      (a, b) => b.at.getTime() - a.at.getTime(),
    )[0];
    if (!latest) {
      return false;
    }
    const locale = getInternalMailLocale();
    const report = await composer.compose(latest.facts, {
      caseId: row.id,
      logger,
      locale,
      appUrl: coreEnv.NEXT_PUBLIC_APP_URL,
      openedAt: row.openedAt,
      solvedAt: row.solvedAt,
    });
    if (!report) {
      logger.error("Alert case has no text for its facts", {
        kind: row.kind,
        caseId: row.id,
      });
      return false;
    }
    const mail = renderAlertMail(
      { ...report, note: latest.note },
      locale,
      composer.tag,
      row.solvedAt !== null,
    );
    const reply = row.rootMessageId
      ? { messageId: row.rootMessageId, references: [row.rootMessageId] }
      : undefined;
    const sent = await this.deps.send(
      { templateId: `alert-${row.kind}`, to, ccEmail, ...mail, reply },
      logger,
      locale,
    );
    if (!sent.ok) {
      logger.error("Alert mail failed", {
        kind: row.kind,
        caseId: row.id,
      });
      return false;
    }
    if (!row.rootMessageId && sent.messageId) {
      await db
        .update(alertCases)
        .set({ rootMessageId: sent.messageId })
        .where(eq(alertCases.id, row.id));
    }
    for (const further of composer.alsoTo(latest.facts)) {
      const extra = await this.deps.send(
        { templateId: `alert-${row.kind}`, to: further, ...mail, reply },
        logger,
        locale,
      );
      if (!extra.ok) {
        logger.error("Alert mail to a further recipient failed", {
          kind: row.kind,
          caseId: row.id,
        });
      }
    }
    return true;
  }

  static async list(
    data: AlertCasesRequestOutput,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: AlertCasesT,
  ): Promise<ResponseType<AlertCasesResponseOutput>> {
    try {
      const rows = await db
        .select()
        .from(alertCases)
        .where(
          and(
            inThisBuild,
            data.id ? eq(alertCases.id, data.id) : undefined,
            data.kind ? eq(alertCases.kind, data.kind) : undefined,
            data.state ? eq(alertCases.state, data.state) : undefined,
          ),
        )
        .orderBy(
          sql`${alertCases.solvedAt} IS NOT NULL`,
          desc(alertCases.severity),
          desc(alertCases.seenAt),
        )
        .limit(data.limit);
      const events =
        rows.length > 0
          ? await db
              .select()
              .from(alertCaseEvents)
              .where(
                inArray(
                  alertCaseEvents.caseId,
                  rows.map(({ id }) => id),
                ),
              )
              .orderBy(asc(alertCaseEvents.at))
          : [];
      const cases = await Promise.all(
        rows.map((row) =>
          this.toCase(
            row,
            events.filter(({ caseId }) => caseId === row.id),
            locale,
            logger,
          ),
        ),
      );
      return success({ cases: cases.filter((entry) => entry !== null) });
    } catch (error) {
      logger.error("Alert cases could not be read", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async toCase(
    row: CaseRow,
    events: EventRow[],
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<AlertCasesResponseOutput["cases"][number] | null> {
    const composer = await alertComposer(row.kind);
    const composed = await composer.compose(row.facts, {
      caseId: row.id,
      logger,
      locale,
      appUrl: coreEnv.NEXT_PUBLIC_APP_URL,
      openedAt: row.openedAt,
      solvedAt: row.solvedAt,
    });
    if (!composed) {
      return null;
    }
    return {
      id: row.id,
      kind: row.kind,
      state: row.state,
      openedAt: row.openedAt,
      seenAt: row.seenAt,
      solvedAt: row.solvedAt,
      subject: composed.subject,
      summary: composed.summary,
      effects: composed.effects,
      cause: composed.cause,
      steps: composed.steps,
      ifNothing: composed.ifNothing,
      details: composed.details,
      history: events.map(({ event, note, at, mailedAt }) => ({
        event,
        note,
        at,
        mailedAt,
      })),
    };
  }
}
