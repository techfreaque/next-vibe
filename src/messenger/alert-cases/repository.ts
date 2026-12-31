import "server-only";

import { and, asc, desc, eq, inArray, isNull, sql } from "drizzle-orm";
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

import { getInternalMailLocale } from "../internal-mail-locale";
import {
  isProductionMailer,
  PLATFORM_SENDER,
  type PlatformMailInput,
  type PlatformMailResult,
  sendViaPlatformMailer,
} from "../system-mailbox/platform-send";
import { alertCaseEvents, alertCases, type AlertFacts } from "./db";
import type {
  AlertCasesRequestOutput,
  AlertCasesResponseOutput,
} from "./definition";
import {
  AlertCaseEvent,
  type AlertCaseEventValue,
  AlertCaseState,
  type AlertKindValue,
} from "./enum";
import type { AlertCasesT } from "./i18n";
import { composeAlert } from "./kinds";
import { renderAlertMail } from "./mail";

const OPS_CC = "thea@unbottled.ai";
const MINUTE_MS = 60_000;

type CaseRow = typeof alertCases.$inferSelect;
type EventRow = typeof alertCaseEvents.$inferSelect;

export interface AlertSignal {
  kind: typeof AlertKindValue;
  /** One open case per kind and key. */
  key: string;
  /** Rises when it gets worse. */
  severity: number;
  /** A stable word for the cause. A new one is news. */
  cause: string;
  facts: AlertFacts;
  /** Further people who get the mails of this case. */
  alsoTo?: readonly string[];
}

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
  ): Promise<void> {
    const { kind, key, severity, cause, facts, alsoTo } = signal;
    await db.transaction(async (tx) => {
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
        return;
      }
      const event =
        row.causes.length === 0
          ? AlertCaseEvent.OPENED
          : severity > row.severity
            ? AlertCaseEvent.WORSE
            : row.causes.includes(cause)
              ? null
              : AlertCaseEvent.NEW_CAUSE;
      await tx
        .update(alertCases)
        .set({
          severity: Math.max(severity, row.severity),
          causes: [...new Set([...row.causes, cause])],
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
    });
    await this.deliver({ kind, key }, alsoTo ?? [], logger, now);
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
      alsoTo,
    }: Pick<AlertSignal, "kind" | "key" | "alsoTo"> & {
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
      await this.deliver({ id: solvedId }, alsoTo ?? [], logger, now);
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

  private static async deliver(
    target: { id: string } | { kind: typeof AlertKindValue; key: string },
    alsoTo: readonly string[],
    logger: EndpointLogger,
    now: Date,
  ): Promise<void> {
    if (!this.deps.mails()) {
      return;
    }
    const [row] = await db
      .select()
      .from(alertCases)
      .where(
        "id" in target
          ? eq(alertCases.id, target.id)
          : this.isOpen(target.kind, target.key),
      );
    if (!row) {
      return;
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
      return;
    }
    const locale = getInternalMailLocale();
    const report = await composeAlert(row.kind, latest.facts, {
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
      return;
    }
    const mail = renderAlertMail(report, locale, row.solvedAt !== null);
    const reply = row.rootMessageId
      ? { messageId: row.rootMessageId, references: [row.rootMessageId] }
      : undefined;
    const sent = await this.deps.send(
      { to: PLATFORM_SENDER, ccEmail: OPS_CC, ...mail, reply },
      logger,
      locale,
    );
    if (!sent.ok) {
      logger.error("Alert mail failed", {
        kind: row.kind,
        caseId: row.id,
        deferred: sent.deferred ?? false,
      });
      if (sent.deferred) {
        await db
          .update(alertCaseEvents)
          .set({ mailedAt: null })
          .where(
            inArray(
              alertCaseEvents.id,
              claimed.map(({ id }) => id),
            ),
          );
      }
      return;
    }
    if (!row.rootMessageId && sent.messageId) {
      await db
        .update(alertCases)
        .set({ rootMessageId: sent.messageId })
        .where(eq(alertCases.id, row.id));
    }
    for (const to of alsoTo) {
      const extra = await this.deps.send(
        { to, ...mail, reply },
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
  ): Promise<AlertCasesResponseOutput["cases"][number] | null> {
    const report = await composeAlert(row.kind, row.facts, {
      locale,
      appUrl: coreEnv.NEXT_PUBLIC_APP_URL,
      openedAt: row.openedAt,
      solvedAt: row.solvedAt,
    });
    return (
      report && {
        id: row.id,
        kind: row.kind,
        state: row.state,
        openedAt: row.openedAt,
        seenAt: row.seenAt,
        solvedAt: row.solvedAt,
        ...report,
        history: events.map(
          ({
            event,
            at,
            mailedAt,
          }): {
            event: typeof AlertCaseEventValue;
            at: Date;
            mailedAt: Date | null;
          } => ({ event, at, mailedAt }),
        ),
      }
    );
  }
}
