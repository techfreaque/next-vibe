/**
 * Chat Settings Repository
 * Database operations for user chat settings
 */

import "server-only";

import { and, count, eq, isNull, or, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getDefaultTimezone } from "next-vibe/core/i18n/core/localization-utils";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { publishAccountToolsChange } from "next-vibe/help-tool/list-invalidation";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { type CronTaskRow, cronTasks } from "next-vibe/tasks/cron/db";
import { scopedTranslation as tasksScopedTranslation } from "next-vibe/tasks/i18n";
import {
  type ScheduleColumns,
  scheduleColumns,
  scheduleOf,
} from "next-vibe/tasks/schedule/stored";

import { getEnvAvailability } from "../../availability/env-availability";
import { refuseInFolderRun } from "../../cortex/_shared/folder-run";
import { dreamTaskId } from "../../cortex/dream/repository";
import { normalizeSelectedSkill } from "../../skills/constants";
import { getDefaultWebPinnedIdsForUser } from "../constants";
import { chatThreads } from "../db";
import { findStandardFolder } from "../folders/standard";
import { checkCodingAgentPreference } from "./coding-agent-check";
import { chatSettings } from "./db";
import type {
  ChatSettingsGetResponseOutput,
  ChatSettingsUpdateRequestOutput,
  ChatSettingsUpdateResponseOutput,
} from "./definition";
import type { SettingsT } from "./i18n";
import {
  defaultAutopilotScheduleForUser,
  defaultDreamerScheduleForUser,
  PULSE_MIN_INTERVAL_MINUTES,
} from "./pulse/constants";
import {
  ensureAutopilotTask,
  ensureDreamTask,
  ensureMamaTask,
  MAMA_DEFAULT_SCHEDULE,
} from "./pulse/repository";
import { dreamRunCost, pulseSessionCost } from "./pulse/session-cost";
import { ChatSettingsRepositoryClient } from "./repository-client";
import {
  mergeWebPins,
  normalizeToolPreferences,
  withToolPreference,
} from "./tool-preferences";

/** The night runs and the coding agent's defaults: they start runs of their own. */
function decidesLaterRuns(
  data: Partial<ChatSettingsUpdateRequestOutput>,
): boolean {
  return Object.entries(data).some(
    ([key, value]) =>
      value !== undefined && /^(dreamer|autopilot|mama|codingAgent)/.test(key),
  );
}

/** A task that could not follow its setting never fails the save. */
async function syncTask(
  name: string,
  saving: Promise<ResponseType<CronTaskRow>>,
  logger: EndpointLogger,
): Promise<void> {
  const message = `Failed to sync ${name} task`;
  try {
    const saved = await saving;
    if (!saved.success) {
      logger.error(message, { reason: saved.message });
    }
  } catch (error) {
    logger.error(message, parseError(error));
  }
}

/**
 * Chat Settings Repository
 */
export class ChatSettingsRepository {
  /**
   * Get user's chat settings
   */
  static async getSettings(
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    t: SettingsT,
  ): Promise<ResponseType<ChatSettingsGetResponseOutput>> {
    const userId = user.id;

    try {
      logger.debug("Fetching settings", { userId });

      const [settings, availability] = await Promise.all([
        db.select().from(chatSettings).where(eq(chatSettings.userId, userId)),
        getEnvAvailability(),
      ]);

      // Query pulse subfolders, thread counts, and task IDs in parallel
      const [dreamerFolderRow, autopilotFolderRow, dreamerTaskId, pulseTasks] =
        await Promise.all([
          findStandardFolder(userId, "dreams"),
          findStandardFolder(userId, "autopilot"),
          dreamTaskId(userId),
          db
            .select({
              id: cronTasks.id,
              name: sql<string>`lower(${cronTasks.displayName})`,
              repeatRule: cronTasks.repeatRule,
            })
            .from(cronTasks)
            .where(
              or(
                and(
                  eq(cronTasks.userId, userId),
                  sql`lower(${cronTasks.displayName}) in ('dreaming', 'autopilot')`,
                ),
                // One for all admins.
                and(
                  isNull(cronTasks.userId),
                  sql`lower(${cronTasks.displayName}) = 'mama heartbeat'`,
                ),
              ),
            ),
        ]);

      const dreamerSubFolderId = dreamerFolderRow?.id ?? null;
      const autopilotSubFolderId = autopilotFolderRow?.id ?? null;
      const autopilotTaskId =
        pulseTasks.find(({ name }) => name === "autopilot")?.id ?? null;
      const ruleOf = (task: string): string | null =>
        pulseTasks.find(({ name }) => name === task)?.repeatRule ?? null;

      const [
        dreamerCountRow,
        autopilotCountRow,
        dreamerSessionCost,
        autopilotSessionCost,
      ] = await Promise.all([
        dreamerSubFolderId
          ? db
              .select({ n: count() })
              .from(chatThreads)
              .where(
                and(
                  eq(chatThreads.userId, userId),
                  eq(chatThreads.folderId, dreamerSubFolderId),
                ),
              )
          : Promise.resolve([{ n: 0 }]),
        autopilotSubFolderId
          ? db
              .select({ n: count() })
              .from(chatThreads)
              .where(
                and(
                  eq(chatThreads.userId, userId),
                  eq(chatThreads.folderId, autopilotSubFolderId),
                ),
              )
          : Promise.resolve([{ n: 0 }]),
        dreamRunCost(dreamerTaskId),
        pulseSessionCost(autopilotTaskId),
      ]);

      const dreamerThreadCount = dreamerCountRow[0]?.n ?? 0;
      const autopilotThreadCount = autopilotCountRow[0]?.n ?? 0;

      if (settings.length === 0) {
        logger.debug("No settings found for user, returning defaults");
        const defaults = ChatSettingsRepositoryClient.getDefaults(
          user,
          availability,
        );
        return success({
          ...defaults,
          dreamerSchedule: defaultDreamerScheduleForUser(userId),
          autopilotSchedule: defaultAutopilotScheduleForUser(userId),
          dreamerPrompt:
            t("post.dreaming.prompt.defaultPrompt") ?? defaults.dreamerPrompt,
          autopilotPrompt:
            t("post.autopilot.prompt.defaultPrompt") ??
            defaults.autopilotPrompt,
          dreamerSubFolderId,
          dreamerThreadCount,
          autopilotSubFolderId,
          autopilotThreadCount,
          dreamerTaskId,
          autopilotTaskId,
          dreamerSessionCost,
          autopilotSessionCost,
        });
      }

      const setting = settings[0];
      const defaults = ChatSettingsRepositoryClient.getDefaults(
        user,
        availability,
      );
      const toolPreferences = setting.toolPreferences
        ? normalizeToolPreferences(setting.toolPreferences)
        : undefined;
      const webPinnedTools = toolPreferences?.webPins
        ? mergeWebPins(
            setting.webPinnedTools ?? getDefaultWebPinnedIdsForUser(user),
            toolPreferences.webPins,
          )
        : (setting.webPinnedTools ?? null);
      const result: ChatSettingsGetResponseOutput = {
        selectedModel: setting.selectedModel ?? defaults.selectedModel,
        selectedSkill: normalizeSelectedSkill(
          setting.selectedSkill ?? defaults.selectedSkill,
        ),
        activeFavoriteId: setting.activeFavoriteId ?? defaults.activeFavoriteId,
        ttsAutoplay: setting.ttsAutoplay ?? defaults.ttsAutoplay,
        ttsLanguage: setting.ttsLanguage ?? undefined,
        sttLanguage: setting.sttLanguage ?? undefined,
        viewMode: setting.viewMode ?? defaults.viewMode,
        detailsDisplay: setting.detailsDisplay ?? defaults.detailsDisplay,
        searchProvider: setting.searchProvider ?? defaults.searchProvider,
        codingAgent: user.roles.includes(UserPermissionRole.ADMIN)
          ? setting.codingAgent
          : null,
        turnStepLimit: setting.turnStepLimit ?? defaults.turnStepLimit,
        turnCreditLimit: setting.turnCreditLimit ?? defaults.turnCreditLimit,
        monthlyCreditLimit:
          setting.monthlyCreditLimit ?? defaults.monthlyCreditLimit,
        dreamerEnabled: setting.dreamerEnabled ?? false,
        dreamerFavoriteId: setting.dreamerFavoriteId ?? null,
        dreamerSchedule: scheduleOf({
          schedule:
            setting.dreamerSchedule ?? defaultDreamerScheduleForUser(userId),
          repeatRule: ruleOf("dreaming"),
        }),
        dreamerPrompt:
          setting.dreamerPrompt ??
          t("post.dreaming.prompt.defaultPrompt") ??
          null,
        autopilotEnabled: setting.autopilotEnabled ?? false,
        autopilotFavoriteId: setting.autopilotFavoriteId ?? null,
        autopilotSchedule: scheduleOf({
          schedule:
            setting.autopilotSchedule ??
            defaultAutopilotScheduleForUser(userId),
          repeatRule: ruleOf("autopilot"),
        }),
        autopilotPrompt:
          setting.autopilotPrompt ??
          t("post.autopilot.prompt.defaultPrompt") ??
          null,
        mamaEnabled: setting.mamaEnabled ?? false,
        mamaSchedule: scheduleOf({
          schedule: setting.mamaSchedule ?? MAMA_DEFAULT_SCHEDULE,
          repeatRule: ruleOf("mama heartbeat"),
        }),
        mamaPrompt: setting.mamaPrompt ?? null,
        webPinnedTools,
        toolPreferences,
        dreamerSubFolderId,
        dreamerThreadCount,
        autopilotSubFolderId,
        autopilotThreadCount,
        dreamerTaskId,
        autopilotTaskId,
        dreamerSessionCost,
        autopilotSessionCost,
      };

      return success(result);
    } catch (error) {
      logger.error("Failed to fetch settings", parseError(error), {
        userId,
        // The message is truncated (long SQL first); keep the driver cause.
        dbCause:
          error instanceof Error && error.cause instanceof Error
            ? error.cause.message
            : undefined,
      });
      return fail({
        message: t("get.errors.server.title") ?? "get.errors.server.title",
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Create or update user's chat settings
   */
  static async upsertSettings(
    data: Partial<ChatSettingsUpdateRequestOutput>,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    t: SettingsT,
    locale: CountryLanguage,
    /** Internal: set on the re-run after losing a first-insert race. */
    lostInsertRace = false,
  ): Promise<ResponseType<ChatSettingsUpdateResponseOutput>> {
    const userId = user.id;
    const confined = decidesLaterRuns(data) ? refuseInFolderRun(locale) : null;
    if (confined) {
      return confined;
    }

    try {
      logger.debug("Upserting settings", { userId });

      let codingAgent = data.codingAgent;
      if (data.codingAgent !== undefined) {
        if (!user.roles.includes(UserPermissionRole.ADMIN)) {
          return fail({
            message: t("post.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        if (data.codingAgent) {
          const checked = await checkCodingAgentPreference(
            data.codingAgent,
            userId,
            t,
          );
          if (!checked.success) {
            return checked;
          }
          codingAgent = checked.data;
        }
      }

      // Get existing settings
      const existing = await db
        .select()
        .from(chatSettings)
        .where(eq(chatSettings.userId, userId));

      const readSchedule = (
        text: string | undefined,
      ): ScheduleColumns | null | undefined =>
        text === undefined
          ? undefined
          : scheduleColumns(text, getDefaultTimezone(locale));
      const dreamerChosen = readSchedule(data.dreamerSchedule);
      const autopilotChosen = readSchedule(data.autopilotSchedule);
      const mamaChosen = readSchedule(data.mamaSchedule);
      if (
        dreamerChosen === null ||
        autopilotChosen === null ||
        mamaChosen === null
      ) {
        return fail({
          message: tasksScopedTranslation
            .scopedT(locale)
            .t("errors.invalidSchedule"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      // A new pulse schedule may not start AI sessions more than once an hour.
      // A schedule already saved stays as the user set it.
      const stored = existing[0];
      const { isPulseScheduleTooFrequent } =
        await import("./pulse/schedule-frequency");
      const tooFrequent = (
        [
          [dreamerChosen, stored?.dreamerSchedule],
          [autopilotChosen, stored?.autopilotSchedule],
          [mamaChosen, stored?.mamaSchedule],
        ] as const
      ).some(
        ([next, current]) =>
          next &&
          next.schedule !== current &&
          isPulseScheduleTooFrequent(scheduleOf(next)),
      );
      if (tooFrequent) {
        return fail({
          message: t("post.errors.scheduleTooFrequent.description", {
            minutes: PULSE_MIN_INTERVAL_MINUTES,
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const defaults = ChatSettingsRepositoryClient.getDefaults(
        user,
        await getEnvAvailability(),
      );

      const patches = Array.isArray(data.toolPreference)
        ? data.toolPreference
        : data.toolPreference
          ? [data.toolPreference]
          : [];
      const preferences = patches.reduce(withToolPreference, {});
      // PostgreSQL applies this expression to the row held by UPDATE, so
      // simultaneous changes for different tools do not overwrite each other.
      const preferencesBase =
        data.webPinnedTools === undefined
          ? sql`coalesce(${chatSettings.toolPreferences}, '{}'::jsonb)`
          : sql`coalesce(${chatSettings.toolPreferences}, '{}'::jsonb) - 'webPins'`;
      const nextPreferences = Object.entries(preferences).reduce(
        (current, [key, values]) => sql`jsonb_set(
          (${current}),
          array[${key}]::text[],
          coalesce((${preferencesBase})->${key}::text, '{}'::jsonb) || ${JSON.stringify(values)}::jsonb,
          true
        )`,
        preferencesBase,
      );

      let result: typeof existing;

      if (existing.length > 0) {
        // Update existing - only store values that differ from defaults
        result = await db
          .update(chatSettings)
          .set({
            updatedAt: new Date(),
            selectedModel: data.selectedModel,
            selectedSkill:
              data.selectedSkill &&
              data.selectedSkill !== defaults.selectedSkill
                ? data.selectedSkill
                : data.selectedSkill === defaults.selectedSkill
                  ? null
                  : undefined,
            activeFavoriteId:
              data.activeFavoriteId !== undefined &&
              data.activeFavoriteId !== defaults.activeFavoriteId
                ? data.activeFavoriteId
                : data.activeFavoriteId === defaults.activeFavoriteId
                  ? null
                  : undefined,
            ttsAutoplay:
              data.ttsAutoplay !== undefined &&
              data.ttsAutoplay !== defaults.ttsAutoplay
                ? data.ttsAutoplay
                : data.ttsAutoplay === defaults.ttsAutoplay
                  ? null
                  : undefined,
            ttsLanguage: data.ttsLanguage,
            sttLanguage: data.sttLanguage,
            viewMode:
              data.viewMode && data.viewMode !== defaults.viewMode
                ? data.viewMode
                : data.viewMode === defaults.viewMode
                  ? null
                  : undefined,
            detailsDisplay: data.detailsDisplay,
            searchProvider:
              data.searchProvider !== undefined
                ? data.searchProvider
                : undefined,
            codingAgent,
            turnStepLimit: data.turnStepLimit,
            turnCreditLimit: data.turnCreditLimit,
            monthlyCreditLimit: data.monthlyCreditLimit,
            dreamerEnabled:
              data.dreamerEnabled !== undefined
                ? data.dreamerEnabled
                : undefined,
            dreamerFavoriteId:
              data.dreamerFavoriteId !== undefined
                ? data.dreamerFavoriteId
                : undefined,
            dreamerSchedule: dreamerChosen?.schedule,
            dreamerPrompt:
              data.dreamerPrompt !== undefined
                ? data.dreamerPrompt === null ||
                  data.dreamerPrompt === t("post.dreaming.prompt.defaultPrompt")
                  ? null
                  : data.dreamerPrompt
                : undefined,
            autopilotEnabled:
              data.autopilotEnabled !== undefined
                ? data.autopilotEnabled
                : undefined,
            autopilotFavoriteId:
              data.autopilotFavoriteId !== undefined
                ? data.autopilotFavoriteId
                : undefined,
            autopilotSchedule: autopilotChosen?.schedule,
            autopilotPrompt:
              data.autopilotPrompt !== undefined
                ? data.autopilotPrompt === null ||
                  data.autopilotPrompt ===
                    t("post.autopilot.prompt.defaultPrompt")
                  ? null
                  : data.autopilotPrompt
                : undefined,
            mamaEnabled:
              data.mamaEnabled !== undefined ? data.mamaEnabled : undefined,
            mamaSchedule: mamaChosen?.schedule,
            mamaPrompt:
              data.mamaPrompt !== undefined ? data.mamaPrompt : undefined,
            webPinnedTools: data.webPinnedTools,
            toolPreferences:
              patches.length > 0 || data.webPinnedTools !== undefined
                ? nextPreferences
                : undefined,
          })
          .where(eq(chatSettings.userId, userId))
          .returning();
      } else {
        result = await db
          .insert(chatSettings)
          .values({
            userId,
            selectedModel: data.selectedModel,
            selectedSkill:
              data.selectedSkill &&
              data.selectedSkill !== defaults.selectedSkill
                ? data.selectedSkill
                : null,
            activeFavoriteId:
              data.activeFavoriteId !== undefined &&
              data.activeFavoriteId !== defaults.activeFavoriteId
                ? data.activeFavoriteId
                : null,
            ttsAutoplay:
              data.ttsAutoplay !== undefined &&
              data.ttsAutoplay !== defaults.ttsAutoplay
                ? data.ttsAutoplay
                : null,
            ttsLanguage: data.ttsLanguage,
            sttLanguage: data.sttLanguage,
            viewMode:
              data.viewMode && data.viewMode !== defaults.viewMode
                ? data.viewMode
                : null,
            detailsDisplay: data.detailsDisplay,
            searchProvider:
              data.searchProvider !== undefined ? data.searchProvider : null,
            codingAgent,
            turnStepLimit: data.turnStepLimit ?? null,
            turnCreditLimit: data.turnCreditLimit ?? null,
            monthlyCreditLimit: data.monthlyCreditLimit ?? null,
            dreamerEnabled:
              data.dreamerEnabled !== undefined ? data.dreamerEnabled : null,
            dreamerFavoriteId:
              data.dreamerFavoriteId !== undefined
                ? data.dreamerFavoriteId
                : null,
            dreamerSchedule: dreamerChosen?.schedule ?? null,
            dreamerPrompt:
              data.dreamerPrompt !== undefined
                ? data.dreamerPrompt === null ||
                  data.dreamerPrompt === t("post.dreaming.prompt.defaultPrompt")
                  ? null
                  : data.dreamerPrompt
                : null,
            autopilotEnabled:
              data.autopilotEnabled !== undefined
                ? data.autopilotEnabled
                : null,
            autopilotFavoriteId:
              data.autopilotFavoriteId !== undefined
                ? data.autopilotFavoriteId
                : null,
            autopilotSchedule: autopilotChosen?.schedule ?? null,
            autopilotPrompt:
              data.autopilotPrompt !== undefined
                ? data.autopilotPrompt === null ||
                  data.autopilotPrompt ===
                    t("post.autopilot.prompt.defaultPrompt")
                  ? null
                  : data.autopilotPrompt
                : null,
            mamaEnabled:
              data.mamaEnabled !== undefined ? data.mamaEnabled : null,
            mamaSchedule: mamaChosen?.schedule ?? null,
            mamaPrompt: data.mamaPrompt !== undefined ? data.mamaPrompt : null,
            webPinnedTools: data.webPinnedTools,
            toolPreferences: patches.length > 0 ? preferences : undefined,
          })
          // Two saves of a brand-new user race (2026-11-17: both read "no
          // row", the second insert hit the user_id unique key -> 500). The
          // loser re-runs as an update on the row the winner created.
          .onConflictDoNothing({ target: chatSettings.userId })
          .returning();
        if (result.length === 0 && !lostInsertRace) {
          return await ChatSettingsRepository.upsertSettings(
            data,
            user,
            logger,
            t,
            locale,
            true,
          );
        }
      }

      if (!result || result.length === 0) {
        return fail({
          message: t("post.errors.server.title") ?? "post.errors.server.title",
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      if (
        patches.some(({ key }) => key !== "webAppHidden") ||
        data.webPinnedTools !== undefined ||
        data.activeFavoriteId !== undefined ||
        data.selectedSkill !== undefined
      ) {
        publishAccountToolsChange(userId, logger);
      }

      // Side-effects: sync pulse tasks when dreamer/autopilot settings change
      const savedRow = result[0];
      if (
        savedRow &&
        (data.dreamerEnabled !== undefined ||
          data.dreamerFavoriteId !== undefined ||
          data.dreamerSchedule !== undefined ||
          data.dreamerPrompt !== undefined)
      ) {
        // Awaited so two quick saves (on, then off) sync the task in order;
        // a failed sync is logged, never fails the settings save.
        await syncTask(
          "dreaming",
          ensureDreamTask(
            userId,
            {
              dreamerEnabled: savedRow.dreamerEnabled ?? false,
              dreamerFavoriteId: savedRow.dreamerFavoriteId ?? null,
              dreamerSchedule: savedRow.dreamerSchedule ?? undefined,
              dreamerPrompt: savedRow.dreamerPrompt ?? null,
            },
            locale,
            logger,
            dreamerChosen,
          ),
          logger,
        );
      }
      if (
        savedRow &&
        (data.autopilotEnabled !== undefined ||
          data.autopilotFavoriteId !== undefined ||
          data.autopilotSchedule !== undefined ||
          data.autopilotPrompt !== undefined)
      ) {
        // Awaited so two quick saves (on, then off) sync the task in order;
        // a failed sync is logged, never fails the settings save.
        await syncTask(
          "autopilot",
          ensureAutopilotTask(
            userId,
            {
              autopilotEnabled: savedRow.autopilotEnabled ?? false,
              autopilotFavoriteId: savedRow.autopilotFavoriteId ?? null,
              autopilotSchedule: savedRow.autopilotSchedule ?? undefined,
              autopilotPrompt: savedRow.autopilotPrompt ?? null,
            },
            locale,
            logger,
            autopilotChosen,
          ),
          logger,
        );
      }
      if (
        savedRow &&
        (data.mamaEnabled !== undefined ||
          data.mamaSchedule !== undefined ||
          data.mamaPrompt !== undefined)
      ) {
        // Awaited so two quick saves (on, then off) sync the task in order;
        // a failed sync is logged, never fails the settings save.
        await syncTask(
          "mama",
          ensureMamaTask(
            userId,
            {
              mamaEnabled: savedRow.mamaEnabled ?? false,
              mamaSchedule: savedRow.mamaSchedule ?? undefined,
              mamaPrompt: savedRow.mamaPrompt ?? null,
            },
            locale,
            logger,
            mamaChosen,
          ),
          logger,
        );
      }

      return success();
    } catch (error) {
      logger.error("Failed to upsert settings", parseError(error), {
        userId,
        // The message is truncated (long SQL first); keep the driver cause.
        dbCause:
          error instanceof Error && error.cause instanceof Error
            ? error.cause.message
            : undefined,
      });
      return fail({
        message: t("post.errors.server.title") ?? "post.errors.server.title",
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
