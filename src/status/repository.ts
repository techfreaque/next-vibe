/**
 * Status page: report for everyone, probe for the cron, incidents for admins.
 */

import "server-only";

import {
  and,
  desc,
  eq,
  gte,
  inArray,
  isNull,
  lt,
  min,
  or,
  sql,
} from "drizzle-orm";
import { chatMessages } from "next-vibe/agent/chat/db";
import { ChatMessageRole } from "next-vibe/agent/chat/enum";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { sharedRead } from "next-vibe/dataflow/dashboard/shared-read";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  statusChecks,
  type StatusIncident,
  statusIncidents,
  statusIncidentUpdates,
} from "./db";
import type { StatusIncidentRow, StatusResponse } from "./definition";
import {
  type CheckStateValue,
  ComponentState,
  type ComponentStateValue,
  IncidentImpact,
  IncidentState,
  type IncidentStateValue,
  StatusComponent,
  StatusComponentDB,
  type StatusComponentValue,
} from "./enum";
import { scopedTranslation } from "./i18n";
import type {
  StatusIncidentUpdateRequest,
  StatusIncidentUpdateResponse,
  StatusIncidentUpdateUrlParams,
} from "./incidents/[incidentId]/definition";
import type {
  StatusIncidentCreateRequest,
  StatusIncidentCreateResponse,
} from "./incidents/definition";
import {
  AI_WINDOW_MINUTES,
  aiChatState,
  buildHistory,
  currentState,
  databaseState,
  type DaySlots,
  HISTORY_DAYS,
  overallState,
  SLOT_MINUTES,
} from "./model";
import type {
  StatusProbeRequest,
  StatusProbeResponse,
} from "./probe/definition";

/** Probe rows older than this are deleted by the probe. */
const RETENTION_DAYS = HISTORY_DAYS + 2;
/** The latest probe of a component counts as current for this long. */
const FRESH_MINUTES = 20;
/** Resolved incidents stay on the page this long. */
const RESOLVED_VISIBLE_DAYS = 30;

/** Chat errors that mean our side or a provider failed, not the user. */
const FAILURE_ERROR_TYPES = [
  "STREAM_ERROR",
  "STREAM_INTERRUPTED",
  "ANSWER_NOT_STARTED",
];

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;

function isCheckState(value: string): value is CheckStateValue {
  return (
    value === ComponentState.OPERATIONAL ||
    value === ComponentState.DEGRADED ||
    value === ComponentState.DOWN
  );
}

async function measureDatabase(): Promise<number | null> {
  const started = performance.now();
  try {
    await db.execute(sql`select 1`);
    return Math.round(performance.now() - started);
  } catch {
    return null;
  }
}

async function loadIncidents(now: Date): Promise<StatusIncidentRow[]> {
  const visibleFrom = new Date(now.getTime() - RESOLVED_VISIBLE_DAYS * DAY_MS);
  const incidents = await db
    .select()
    .from(statusIncidents)
    .where(
      or(
        isNull(statusIncidents.resolvedAt),
        gte(statusIncidents.resolvedAt, visibleFrom),
      ),
    )
    .orderBy(desc(statusIncidents.startedAt))
    .limit(50);
  const updates =
    incidents.length === 0
      ? []
      : await db
          .select()
          .from(statusIncidentUpdates)
          .where(
            inArray(
              statusIncidentUpdates.incidentId,
              incidents.map((incident) => incident.id),
            ),
          )
          .orderBy(desc(statusIncidentUpdates.createdAt));
  return incidents.map((incident) => toIncidentRow(incident, updates));
}

function toIncidentRow(
  incident: StatusIncident,
  updates: readonly {
    incidentId: string;
    state: IncidentStateValue;
    message: string;
    createdAt: Date;
  }[],
): StatusIncidentRow {
  return {
    id: incident.id,
    title: incident.title,
    impact: incident.impact,
    state: incident.state,
    components: incident.components,
    startedAt: incident.startedAt.toISOString(),
    resolvedAt: incident.resolvedAt?.toISOString() ?? null,
    updates: updates
      .filter((update) => update.incidentId === incident.id)
      .map((update) => ({
        state: update.state,
        message: update.message,
        createdAt: update.createdAt.toISOString(),
      })),
  };
}

/** Incidents that change the current state: open, and already started. */
function activeImpacts(
  incidents: readonly StatusIncidentRow[],
  now: Date,
): {
  impact: StatusIncidentRow["impact"];
  components: StatusComponentValue[];
}[] {
  return incidents
    .filter(
      (incident) =>
        incident.resolvedAt === null &&
        incident.state !== IncidentState.SCHEDULED &&
        Date.parse(incident.startedAt) <= now.getTime(),
    )
    .map((incident) => ({
      impact: incident.impact,
      components: incident.components,
    }));
}

/** Counts incident changes, so that a posted incident shows at once. */
let reportVersion = 0;

export class StatusRepository {
  /** The same for everybody: one database round a minute, however many ask. */
  private static readonly sharedReport = sharedRead(
    () => String(reportVersion),
    ({ logger, locale }: { logger: EndpointLogger; locale: CountryLanguage }) =>
      StatusRepository.loadReport(logger, locale),
  );

  static async report(
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<StatusResponse>> {
    return StatusRepository.sharedReport({ logger, locale });
  }

  private static async loadReport(
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<StatusResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const now = new Date();
      const from = new Date(
        Date.parse(`${now.toISOString().slice(0, 10)}T00:00:00.000Z`) -
          (HISTORY_DAYS - 1) * DAY_MS,
      );
      const slot = sql`floor(extract(epoch from ${statusChecks.checkedAt}) / ${SLOT_MINUTES * 60})`;
      const [samples, [first], latest, incidents, dbLatency] =
        await Promise.all([
          db
            .select({
              component: statusChecks.component,
              date: sql<string>`to_char(${statusChecks.checkedAt} at time zone 'UTC', 'YYYY-MM-DD')`,
              slots: sql<number>`count(distinct ${slot})`.mapWith(Number),
              downSlots:
                sql<number>`count(distinct case when ${statusChecks.state} = ${ComponentState.DOWN} then ${slot} end)`.mapWith(
                  Number,
                ),
              degradedSlots:
                sql<number>`count(distinct case when ${statusChecks.state} = ${ComponentState.DEGRADED} then ${slot} end)`.mapWith(
                  Number,
                ),
            })
            .from(statusChecks)
            .where(gte(statusChecks.checkedAt, from))
            .groupBy(sql`1`, sql`2`),
          db
            .select({ at: min(statusChecks.checkedAt) })
            .from(statusChecks)
            .where(eq(statusChecks.component, StatusComponent.PLATFORM)),
          db
            .selectDistinctOn([statusChecks.component], {
              component: statusChecks.component,
              state: statusChecks.state,
              latencyMs: statusChecks.latencyMs,
              checkedAt: statusChecks.checkedAt,
            })
            .from(statusChecks)
            .where(
              gte(
                statusChecks.checkedAt,
                new Date(now.getTime() - FRESH_MINUTES * MINUTE_MS),
              ),
            )
            .orderBy(statusChecks.component, desc(statusChecks.checkedAt)),
          loadIncidents(now),
          measureDatabase(),
        ]);

      const daySlots: DaySlots[] = samples.map((sample) => ({
        component: sample.component,
        date: sample.date,
        slots: sample.slots,
        downSlots: sample.downSlots,
        degradedSlots: sample.degradedSlots,
      }));
      const history = buildHistory({
        components: StatusComponentDB,
        samples: daySlots,
        firstCheckAt: first?.at ?? null,
        now,
      });
      const impacts = activeImpacts(incidents, now);
      const latestBy = new Map(latest.map((row) => [row.component, row]));

      const components = history.map((entry) => {
        const probe = latestBy.get(entry.component);
        let probed: ComponentStateValue =
          probe?.state ?? ComponentState.NO_DATA;
        let latencyMs = probe?.latencyMs ?? null;
        if (entry.component === StatusComponent.PLATFORM) {
          // This answer itself proves the platform is serving requests.
          probed = ComponentState.OPERATIONAL;
        } else if (entry.component === StatusComponent.DATABASE) {
          probed = databaseState(dbLatency);
          latencyMs = dbLatency;
        }
        return {
          component: entry.component,
          state: currentState(entry.component, probed, impacts),
          uptime: entry.uptime,
          latencyMs,
          days: entry.days,
        };
      });
      const checkedAt = latest
        .map((row) => row.checkedAt.getTime())
        .reduce<number | null>(
          (newest, at) => (newest === null || at > newest ? at : newest),
          null,
        );

      return success({
        overall: overallState(components.map((row) => row.state)),
        checkedAt:
          checkedAt === null ? null : new Date(checkedAt).toISOString(),
        components,
        incidents,
      });
    } catch (error) {
      logger.error("Status report failed", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** One probe round: platform, database and AI chat; prunes old rows. */
  static async probe(
    data: StatusProbeRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<StatusProbeResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const now = new Date();
      const dbLatency = await measureDatabase();
      const windowStart = new Date(
        now.getTime() - AI_WINDOW_MINUTES * MINUTE_MS,
      );
      const [ai] = await db
        .select({
          turns:
            sql<number>`count(*) filter (where ${chatMessages.role} = ${ChatMessageRole.ASSISTANT})`.mapWith(
              Number,
            ),
          failures:
            sql<number>`count(*) filter (where ${chatMessages.role} = ${ChatMessageRole.ERROR} and (${inArray(chatMessages.errorType, FAILURE_ERROR_TYPES)} or ${chatMessages.errorType} ~ '^5[0-9][0-9]$'))`.mapWith(
              Number,
            ),
        })
        .from(chatMessages)
        .where(
          and(
            gte(chatMessages.createdAt, windowStart),
            inArray(chatMessages.role, [
              ChatMessageRole.ASSISTANT,
              ChatMessageRole.ERROR,
            ]),
          ),
        );
      const aiState = aiChatState(ai?.turns ?? 0, ai?.failures ?? 0);

      const rows: {
        component: StatusComponentValue;
        state: CheckStateValue;
        latencyMs: number | null;
      }[] = [
        {
          component: StatusComponent.PLATFORM,
          state: ComponentState.OPERATIONAL,
          latencyMs: null,
        },
      ];
      const dbState = databaseState(dbLatency);
      if (isCheckState(dbState)) {
        rows.push({
          component: StatusComponent.DATABASE,
          state: dbState,
          latencyMs: dbLatency,
        });
      }
      if (aiState !== null && isCheckState(aiState)) {
        rows.push({
          component: StatusComponent.AI_CHAT,
          state: aiState,
          latencyMs: null,
        });
      }

      let pruned = 0;
      if (!data.dryRun) {
        await db
          .insert(statusChecks)
          .values(rows.map((row) => ({ ...row, checkedAt: now })));
        const deleted = await db
          .delete(statusChecks)
          .where(
            lt(
              statusChecks.checkedAt,
              new Date(now.getTime() - RETENTION_DAYS * DAY_MS),
            ),
          )
          .returning({ id: statusChecks.id });
        pruned = deleted.length;
      }
      if (
        dbState !== ComponentState.OPERATIONAL ||
        aiState === ComponentState.DOWN
      ) {
        logger.warn("Status probe found a problem", {
          database: dbState,
          databaseLatencyMs: dbLatency,
          aiChat: aiState,
          aiTurns: ai?.turns ?? 0,
          aiFailures: ai?.failures ?? 0,
        });
      }
      return success({
        checks: rows.map((row) => ({
          component: row.component,
          state: row.state,
          latencyMs: row.latencyMs,
        })),
        aiTurns: ai?.turns ?? 0,
        aiFailures: ai?.failures ?? 0,
        pruned,
        saved: !data.dryRun,
      });
    } catch (error) {
      logger.error("Status probe failed", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async createIncident(
    data: StatusIncidentCreateRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<StatusIncidentCreateResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const now = new Date();
      const startedAt = data.startsAt ? new Date(data.startsAt) : now;
      const state =
        data.impact === IncidentImpact.MAINTENANCE && startedAt > now
          ? IncidentState.SCHEDULED
          : data.state;
      const incident = await db.transaction(async (tx) => {
        const [created] = await tx
          .insert(statusIncidents)
          .values({
            title: data.title,
            impact: data.impact,
            state,
            components: [...new Set(data.components)],
            startedAt,
            resolvedAt: state === IncidentState.RESOLVED ? now : null,
            createdByUserId: userId,
          })
          .returning();
        if (!created) {
          return undefined;
        }
        await tx.insert(statusIncidentUpdates).values({
          incidentId: created.id,
          state,
          message: data.message,
          createdByUserId: userId,
          createdAt: now,
        });
        return created;
      });
      if (!incident) {
        return fail({
          message: t("errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      reportVersion += 1;
      logger.info("Status incident posted", {
        incidentId: incident.id,
        impact: incident.impact,
        state: incident.state,
      });
      return success({ id: incident.id, savedState: incident.state });
    } catch (error) {
      logger.error("Status incident create failed", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async updateIncident(
    data: StatusIncidentUpdateRequest,
    urlPathParams: StatusIncidentUpdateUrlParams,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<StatusIncidentUpdateResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const now = new Date();
      const updated = await db.transaction(async (tx) => {
        const [row] = await tx
          .update(statusIncidents)
          .set({
            state: data.state,
            resolvedAt: data.state === IncidentState.RESOLVED ? now : null,
            ...(data.components && {
              components: [...new Set(data.components)],
            }),
            updatedAt: now,
          })
          .where(eq(statusIncidents.id, urlPathParams.incidentId))
          .returning();
        if (!row) {
          return undefined;
        }
        await tx.insert(statusIncidentUpdates).values({
          incidentId: row.id,
          state: data.state,
          message: data.message,
          createdByUserId: userId,
          createdAt: now,
        });
        return row;
      });
      if (!updated) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      reportVersion += 1;
      const updates = await db
        .select()
        .from(statusIncidentUpdates)
        .where(eq(statusIncidentUpdates.incidentId, updated.id))
        .orderBy(desc(statusIncidentUpdates.createdAt));
      logger.info("Status incident updated", {
        incidentId: updated.id,
        state: updated.state,
      });
      return success({ incident: toIncidentRow(updated, updates) });
    } catch (error) {
      logger.error("Status incident update failed", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
