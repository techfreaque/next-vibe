/**
 * Chat Settings Repository Client
 * Handles localStorage operations for chat settings
 * Used for non-authenticated users
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { success } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { storage } from "next-vibe/ui/lib/storage";
import { z } from "zod";

import { DEFAULT_CHAT_MODEL_SELECTION } from "../../ai-stream/constants";
import type { ChatModelId } from "../../ai-stream/models";
import { getBestChatModel, pickedChatModelId } from "../../ai-stream/models";
import type { AgentEnvAvailability } from "../../availability/env-availability";
import { getClientAvailability } from "../../availability/env-availability-state";
import {
  sttLanguageSchema,
  ttsLanguageSchema,
} from "../../media/shared/speech-language";
import { DEFAULT_SKILLS } from "../../skills/config";
import { normalizeSelectedSkill } from "../../skills/constants";
import { localDefaultModesReady } from "../../skills/favorites/local-default-mode";
import { pickSkillVariant } from "../../skills/variants/pick-variant";
import { STORAGE_KEYS } from "../constants";
import { ViewMode } from "../enum";
import { isSkillVariantId, parseSkillId } from "../slugify";
import {
  DEFAULT_MONTHLY_CREDIT_LIMIT,
  DEFAULT_TURN_CREDIT_LIMIT,
  DEFAULT_TURN_STEP_LIMIT,
} from "./constants";
import type {
  ChatSettingsGetResponseOutput,
  ChatSettingsUpdateRequestOutput,
} from "./definition";
import { DEFAULT_DETAILS_DISPLAY, DetailsDisplayDB } from "./enum";
import {
  AUTOPILOT_DEFAULT_SCHEDULE,
  DREAM_DEFAULT_SCHEDULE,
  MAMA_DEFAULT_SCHEDULE,
} from "./pulse/constants";

const detailsDisplaySchema = z.enum(DetailsDisplayDB);

/**
 * Chat Settings Repository Client
 * Static class for client-side settings management
 */
export class ChatSettingsRepositoryClient {
  /**
   * Get settings (mirrors server getSettings)
   */
  static async getSettings(
    logger: EndpointLogger,
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
  ): Promise<ResponseType<ChatSettingsGetResponseOutput>> {
    try {
      const settings = await this.loadLocalSettings(user, availability, logger);
      logger.debug("Loaded settings from localStorage");
      return success(settings);
    } catch (error) {
      logger.error(
        "Failed to load settings",
        error instanceof Error ? error : new Error(String(error)),
      );
      return success(this.getDefaults(user, availability));
    }
  }

  /**
   * Update settings (mirrors server updateSettings)
   */
  static async updateSettings(
    data: ChatSettingsUpdateRequestOutput,
    logger: EndpointLogger,
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
  ): Promise<ResponseType<never>> {
    try {
      await this.updateLocalSettings(data, user, availability, logger);
      return success();
    } catch (error) {
      logger.error(
        "Failed to update settings",
        error instanceof Error ? error : new Error(String(error)),
      );
      return success();
    }
  }

  /**
   * Get default values - shared between client and server
   * Resolves selectedModel through DEFAULT_CHAT_MODEL_SELECTION with env filtering
   */
  static getDefaults(
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
  ): ChatSettingsGetResponseOutput {
    return {
      selectedModel:
        getBestChatModel(DEFAULT_CHAT_MODEL_SELECTION, user, availability)
          ?.id ?? null,
      selectedSkill: "thea",
      activeFavoriteId: null,
      ttsAutoplay: false,
      viewMode: ViewMode.LINEAR,
      detailsDisplay: DEFAULT_DETAILS_DISPLAY,
      searchProvider: null,
      codingAgent: null,
      turnStepLimit: DEFAULT_TURN_STEP_LIMIT,
      turnCreditLimit: DEFAULT_TURN_CREDIT_LIMIT,
      monthlyCreditLimit: DEFAULT_MONTHLY_CREDIT_LIMIT,
      dreamerEnabled: false,
      dreamerFavoriteId: null,
      dreamerSchedule: DREAM_DEFAULT_SCHEDULE,
      dreamerPrompt: null,
      autopilotEnabled: false,
      autopilotFavoriteId: null,
      autopilotSchedule: AUTOPILOT_DEFAULT_SCHEDULE,
      autopilotPrompt: null,
      mamaEnabled: false,
      mamaSchedule: MAMA_DEFAULT_SCHEDULE,
      mamaPrompt: null,
      webPinnedTools: null,
      dreamerSubFolderId: null,
      dreamerThreadCount: 0,
      autopilotSubFolderId: null,
      autopilotThreadCount: 0,
      dreamerTaskId: null,
      autopilotTaskId: null,
      dreamerSessionCost: null,
      autopilotSessionCost: null,
    };
  }

  /**
   * Load settings from localStorage - merges stored overrides with defaults
   */
  static async loadLocalSettings(
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
    logger: EndpointLogger,
  ): Promise<ChatSettingsGetResponseOutput> {
    const overrides = await this.loadLocalOverrides(logger);
    return this.mergeLocalSettings(overrides, user, availability);
  }

  private static async loadLocalOverrides(
    logger: EndpointLogger,
  ): Promise<ChatSettingsGetResponseOutput | null> {
    if (typeof window === "undefined") {
      return null;
    }

    await localDefaultModesReady(logger);
    const stored = await storage.getItem(STORAGE_KEYS.CHAT_SETTINGS, logger);
    if (!stored) {
      return null;
    }

    try {
      const schema = z.custom<ChatSettingsGetResponseOutput>(
        (v) => typeof v === "object" && v !== null,
      );
      const parsed = schema.safeParse(JSON.parse(stored));
      return parsed.success ? parsed.data : null;
    } catch (error) {
      logger.warn("Failed to parse local chat settings - using defaults", {
        error: error instanceof Error ? error.message : String(error),
        component: "ChatSettingsRepositoryClient",
        operation: "loadLocalSettings",
        storageKey: STORAGE_KEYS.CHAT_SETTINGS,
        storedLength: stored.length,
      });
      return null;
    }
  }

  private static mergeLocalSettings(
    overrides: ChatSettingsGetResponseOutput | null,
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
  ): ChatSettingsGetResponseOutput {
    const defaults = this.getDefaults(user, availability);
    if (!overrides) {
      return defaults;
    }
    // Merge overrides with defaults
    // Use 'in' check for nullable fields to distinguish "explicitly set to null" from "not set"
    return {
      selectedModel: overrides.selectedModel ?? defaults.selectedModel,
      selectedSkill: normalizeSelectedSkill(
        overrides.selectedSkill ?? defaults.selectedSkill,
      ),
      activeFavoriteId:
        "activeFavoriteId" in overrides
          ? overrides.activeFavoriteId
          : defaults.activeFavoriteId,
      ttsAutoplay: overrides.ttsAutoplay ?? defaults.ttsAutoplay,
      ttsLanguage: ttsLanguageSchema.safeParse(overrides.ttsLanguage).data,
      sttLanguage: sttLanguageSchema.safeParse(overrides.sttLanguage).data,
      viewMode: overrides.viewMode ?? defaults.viewMode,
      detailsDisplay:
        detailsDisplaySchema.safeParse(overrides.detailsDisplay).data ??
        defaults.detailsDisplay,
      searchProvider:
        "searchProvider" in overrides
          ? overrides.searchProvider
          : defaults.searchProvider,
      codingAgent:
        "codingAgent" in overrides
          ? overrides.codingAgent
          : defaults.codingAgent,
      turnStepLimit: defaults.turnStepLimit,
      turnCreditLimit: defaults.turnCreditLimit,
      monthlyCreditLimit: defaults.monthlyCreditLimit,
      dreamerEnabled: overrides.dreamerEnabled ?? defaults.dreamerEnabled,
      dreamerFavoriteId:
        "dreamerFavoriteId" in overrides
          ? overrides.dreamerFavoriteId
          : defaults.dreamerFavoriteId,
      dreamerSchedule: overrides.dreamerSchedule ?? defaults.dreamerSchedule,
      dreamerPrompt:
        "dreamerPrompt" in overrides
          ? overrides.dreamerPrompt
          : defaults.dreamerPrompt,
      autopilotEnabled: overrides.autopilotEnabled ?? defaults.autopilotEnabled,
      autopilotFavoriteId:
        "autopilotFavoriteId" in overrides
          ? overrides.autopilotFavoriteId
          : defaults.autopilotFavoriteId,
      autopilotSchedule:
        overrides.autopilotSchedule ?? defaults.autopilotSchedule,
      autopilotPrompt:
        "autopilotPrompt" in overrides
          ? overrides.autopilotPrompt
          : defaults.autopilotPrompt,
      mamaEnabled: overrides.mamaEnabled ?? defaults.mamaEnabled,
      mamaSchedule: overrides.mamaSchedule ?? defaults.mamaSchedule,
      mamaPrompt:
        "mamaPrompt" in overrides ? overrides.mamaPrompt : defaults.mamaPrompt,
      webPinnedTools:
        "webPinnedTools" in overrides
          ? overrides.webPinnedTools
          : defaults.webPinnedTools,
      // These are server-computed, never persisted in localStorage
      dreamerSubFolderId: null,
      dreamerThreadCount: 0,
      autopilotSubFolderId: null,
      autopilotThreadCount: 0,
      dreamerTaskId: null,
      autopilotTaskId: null,
      dreamerSessionCost: null,
      autopilotSessionCost: null,
    };
  }

  /**
   * Save settings to localStorage, keeping explicitly chosen display modes
   */
  private static async saveLocalSettings(
    settings: ChatSettingsGetResponseOutput,
    selectedModelOverride: ChatModelId | null | undefined,
    detailsDisplayOverride:
      | ChatSettingsGetResponseOutput["detailsDisplay"]
      | undefined,
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
    logger: EndpointLogger,
  ): Promise<void> {
    if (typeof window === "undefined") {
      return;
    }

    const defaults = this.getDefaults(user, availability);
    const overrides: Partial<ChatSettingsGetResponseOutput> = {};

    if (selectedModelOverride) {
      overrides.selectedModel = selectedModelOverride;
    }
    if (settings.selectedSkill !== defaults.selectedSkill) {
      overrides.selectedSkill = settings.selectedSkill;
    }
    if (settings.activeFavoriteId !== defaults.activeFavoriteId) {
      overrides.activeFavoriteId = settings.activeFavoriteId;
    }
    if (settings.ttsAutoplay !== defaults.ttsAutoplay) {
      overrides.ttsAutoplay = settings.ttsAutoplay;
    }
    if (settings.ttsLanguage !== undefined) {
      overrides.ttsLanguage = settings.ttsLanguage;
    }
    if (settings.sttLanguage !== undefined) {
      overrides.sttLanguage = settings.sttLanguage;
    }
    if (settings.viewMode !== defaults.viewMode) {
      overrides.viewMode = settings.viewMode;
    }
    if (detailsDisplayOverride !== undefined) {
      overrides.detailsDisplay = detailsDisplayOverride;
    }
    if (settings.searchProvider !== defaults.searchProvider) {
      overrides.searchProvider = settings.searchProvider;
    }
    if (settings.codingAgent !== defaults.codingAgent) {
      overrides.codingAgent = settings.codingAgent;
    }
    if (settings.dreamerEnabled !== defaults.dreamerEnabled) {
      overrides.dreamerEnabled = settings.dreamerEnabled;
    }
    if (settings.dreamerFavoriteId !== defaults.dreamerFavoriteId) {
      overrides.dreamerFavoriteId = settings.dreamerFavoriteId;
    }
    if (settings.dreamerSchedule !== defaults.dreamerSchedule) {
      overrides.dreamerSchedule = settings.dreamerSchedule;
    }
    if (settings.dreamerPrompt !== defaults.dreamerPrompt) {
      overrides.dreamerPrompt = settings.dreamerPrompt;
    }
    if (settings.autopilotEnabled !== defaults.autopilotEnabled) {
      overrides.autopilotEnabled = settings.autopilotEnabled;
    }
    if (settings.autopilotFavoriteId !== defaults.autopilotFavoriteId) {
      overrides.autopilotFavoriteId = settings.autopilotFavoriteId;
    }
    if (settings.autopilotSchedule !== defaults.autopilotSchedule) {
      overrides.autopilotSchedule = settings.autopilotSchedule;
    }
    if (settings.autopilotPrompt !== defaults.autopilotPrompt) {
      overrides.autopilotPrompt = settings.autopilotPrompt;
    }
    if (settings.mamaEnabled !== defaults.mamaEnabled) {
      overrides.mamaEnabled = settings.mamaEnabled;
    }
    if (settings.mamaSchedule !== defaults.mamaSchedule) {
      overrides.mamaSchedule = settings.mamaSchedule;
    }
    if (settings.mamaPrompt !== defaults.mamaPrompt) {
      overrides.mamaPrompt = settings.mamaPrompt;
    }
    if (settings.webPinnedTools !== defaults.webPinnedTools) {
      overrides.webPinnedTools = settings.webPinnedTools;
    }

    if (Object.keys(overrides).length === 0) {
      await storage.removeItem(STORAGE_KEYS.CHAT_SETTINGS, logger);
    } else {
      await storage.setItem(
        STORAGE_KEYS.CHAT_SETTINGS,
        JSON.stringify(overrides),
        logger,
      );
    }
  }

  /**
   * Update settings in localStorage by merging updates with current settings
   */
  static async updateLocalSettings(
    updates: Partial<ChatSettingsUpdateRequestOutput>,
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
    logger: EndpointLogger,
  ): Promise<ChatSettingsGetResponseOutput> {
    const overrides = await this.loadLocalOverrides(logger);
    const current = this.mergeLocalSettings(overrides, user, availability);
    const updated: ChatSettingsGetResponseOutput = {
      selectedModel: updates.selectedModel ?? current.selectedModel,
      selectedSkill: updates.selectedSkill ?? current.selectedSkill,
      activeFavoriteId:
        updates.activeFavoriteId !== undefined
          ? updates.activeFavoriteId
          : current.activeFavoriteId,
      ttsAutoplay:
        updates.ttsAutoplay !== undefined
          ? updates.ttsAutoplay
          : current.ttsAutoplay,
      ttsLanguage: updates.ttsLanguage ?? current.ttsLanguage,
      sttLanguage: updates.sttLanguage ?? current.sttLanguage,
      viewMode: updates.viewMode ?? current.viewMode,
      detailsDisplay: updates.detailsDisplay ?? current.detailsDisplay,
      searchProvider:
        updates.searchProvider !== undefined
          ? updates.searchProvider
          : current.searchProvider,
      codingAgent:
        updates.codingAgent !== undefined
          ? updates.codingAgent
          : current.codingAgent,
      turnStepLimit: current.turnStepLimit,
      turnCreditLimit: current.turnCreditLimit,
      monthlyCreditLimit: current.monthlyCreditLimit,
      dreamerEnabled:
        updates.dreamerEnabled !== undefined
          ? updates.dreamerEnabled
          : current.dreamerEnabled,
      dreamerFavoriteId:
        updates.dreamerFavoriteId !== undefined
          ? updates.dreamerFavoriteId
          : current.dreamerFavoriteId,
      dreamerSchedule:
        updates.dreamerSchedule !== undefined
          ? updates.dreamerSchedule
          : current.dreamerSchedule,
      dreamerPrompt:
        updates.dreamerPrompt !== undefined
          ? updates.dreamerPrompt
          : current.dreamerPrompt,
      autopilotEnabled:
        updates.autopilotEnabled !== undefined
          ? updates.autopilotEnabled
          : current.autopilotEnabled,
      autopilotFavoriteId:
        updates.autopilotFavoriteId !== undefined
          ? updates.autopilotFavoriteId
          : current.autopilotFavoriteId,
      autopilotSchedule:
        updates.autopilotSchedule !== undefined
          ? updates.autopilotSchedule
          : current.autopilotSchedule,
      autopilotPrompt:
        updates.autopilotPrompt !== undefined
          ? updates.autopilotPrompt
          : current.autopilotPrompt,
      mamaEnabled:
        updates.mamaEnabled !== undefined
          ? updates.mamaEnabled
          : current.mamaEnabled,
      mamaSchedule:
        updates.mamaSchedule !== undefined
          ? updates.mamaSchedule
          : current.mamaSchedule,
      mamaPrompt:
        updates.mamaPrompt !== undefined
          ? updates.mamaPrompt
          : current.mamaPrompt,
      webPinnedTools:
        updates.webPinnedTools !== undefined
          ? updates.webPinnedTools
          : current.webPinnedTools,
      // Server-computed fields - preserved from current, never written to localStorage
      dreamerSubFolderId: current.dreamerSubFolderId,
      dreamerThreadCount: current.dreamerThreadCount,
      autopilotSubFolderId: current.autopilotSubFolderId,
      autopilotThreadCount: current.autopilotThreadCount,
      dreamerTaskId: current.dreamerTaskId,
      autopilotTaskId: current.autopilotTaskId,
      dreamerSessionCost: current.dreamerSessionCost,
      autopilotSessionCost: current.autopilotSessionCost,
    };

    await this.saveLocalSettings(
      updated,
      updates.selectedModel ?? overrides?.selectedModel,
      updates.detailsDisplay ??
        detailsDisplaySchema.safeParse(overrides?.detailsDisplay).data,
      user,
      availability,
      logger,
    );
    return updated;
  }

  /**
   * The chat model a default-skill variant runs for this user, from an id
   * that names the variant explicitly ("skill__variant", as skillId or as the
   * favorite id). null when no variant is named (a plain skill id would
   * silently pick the default variant) or the skill is custom.
   */
  static resolveVariantModelId(params: {
    favoriteId: string | null;
    skillId: string | null;
    user: JwtPayloadType;
    availability: AgentEnvAvailability;
  }): ChatModelId | null {
    const { favoriteId, skillId, user, availability } = params;
    const composite =
      skillId && isSkillVariantId(skillId)
        ? skillId
        : favoriteId && isSkillVariantId(favoriteId)
          ? favoriteId
          : null;
    if (!composite) {
      return null;
    }
    const { skillId: baseSkillId, variantId } = parseSkillId(composite);
    const skill = DEFAULT_SKILLS.find((s) => s.id === baseSkillId);
    if (!skill || !variantId) {
      return null;
    }
    const variant = pickSkillVariant(skill.variants, variantId);
    if (!variant) {
      return null;
    }
    // The variant's own pick, even when this client cannot serve it: the
    // stream must name that model so the server refuses it by name instead
    // of the send going out without a model (and running another one).
    return (
      pickedChatModelId(variant.modelSelection) ??
      getBestChatModel(variant.modelSelection, user, availability)?.id ??
      null
    );
  }

  /**
   * Select a favorite and update settings
   * Handles optimistic updates for both settings and favorites list
   */
  static async selectFavorite(params: {
    /** Null when the picked mode is not saved: skill and model carry it. */
    favoriteId: string | null;
    modelId: ChatModelId | null;
    skillId: string | null;
    logger: EndpointLogger;
    locale: CountryLanguage;
    user: JwtPayloadType;
    /** The app switched the mode itself (a skill link), nobody picked it. */
    automatic?: boolean;
  }): Promise<void> {
    const { favoriteId, skillId, logger, locale, user } = params;
    // No model from the caller: take the skill variant's own pick instead of
    // keeping the previous selectedModel. The stream runs `selectedModel`
    // (the favorite is only context), so a kept model made the active mode and
    // the model that answers diverge. Prod 2026-11-14: "Uncensored" was the
    // active mode, Gemini 4 Argon (the earlier "All-Seeing" pick) answered.
    const modelId =
      params.modelId ??
      ChatSettingsRepositoryClient.resolveVariantModelId({
        favoriteId,
        skillId,
        user,
        availability: getClientAvailability(),
      });
    if (!params.modelId) {
      logger.debug("selectFavorite: model resolved from the skill variant", {
        favoriteId,
        skillId,
        modelId,
      });
    }

    const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
    const settingsDefinition = await import("./definition");
    const favoritesDefinition =
      await import("../../skills/favorites/definition");

    // Optimistic update 1: Update settings
    apiClient.updateEndpointData(
      settingsDefinition.default.GET,
      logger,
      (oldData) => {
        if (!oldData?.success) {
          return oldData;
        }

        return {
          success: true,
          data: {
            ...oldData.data,
            activeFavoriteId: favoriteId,
            ...(modelId && { selectedModel: modelId }),
            ...(skillId && { selectedSkill: skillId }),
          },
        };
      },
    );

    // Optimistic update 2: Update favorites list to show new active badge
    apiClient.updateEndpointData(
      favoritesDefinition.default.GET,
      logger,
      (oldData) => {
        if (!oldData?.success || !oldData.data?.favorites) {
          return undefined;
        }

        // Update all favorites: remove active badge from others, add to selected one
        const updatedList = oldData.data.favorites.map((fav) => ({
          ...fav,
          activeBadge: fav.id === favoriteId ? ("active" as const) : null,
        }));

        return success({ ...oldData.data, favorites: updatedList });
      },
    );

    if (!params.automatic) {
      const { useModelSelectorState } =
        await import("../hooks/model-selector-state");
      useModelSelectorState.getState().notePick();
    }

    // Call the mutation to persist on server (or localStorage). A refused save
    // comes back as a value, it does not throw.
    let failure: string | undefined;
    try {
      const result = await apiClient.mutate(
        settingsDefinition.default.POST,
        logger,
        user,
        {
          activeFavoriteId: favoriteId,
          ...(modelId && { selectedModel: modelId }),
          ...(skillId && { selectedSkill: skillId }),
        },
        undefined,
        locale,
      );
      failure = result.success ? undefined : result.message;
    } catch (error) {
      failure = error instanceof Error ? error.message : String(error);
    }
    if (failure !== undefined) {
      logger.error("Failed to update active favorite", {
        errorMessage: failure,
      });
      // Revert optimistic updates on error
      await apiClient.refetchEndpoint(settingsDefinition.default.GET, logger);
      await apiClient.refetchEndpoint(favoritesDefinition.default.GET, logger);
    }
  }
}
