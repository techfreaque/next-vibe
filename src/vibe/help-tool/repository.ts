/**
 * Help Repository — per-surface PRESENTATION.
 *
 * What remains here is everything that knows about THIS build's surfaces: which
 * platforms count as compact, which locale to load meta for, and how each surface
 * words its hints. The parts that do not vary by surface live in ./repository/:
 *   - meta-filter.ts  pure enumeration (platform/role filtering, categories)
 *   - serialize.ts    pure EndpointMeta → wire shape
 *   - paging.ts       result-size thresholds
 *   - remote.ts       remote-instance discovery (needs a second instance)
 *   - agent-pins.ts   DB-backed favorites/skill pin resolution
 *
 * Uses static endpoints-meta (generated) for all listing/filtering/searching.
 * Only loads full endpoint definitions for parameter schema in detail view.
 */

import "server-only";

import { z } from "zod";

import {
  currentWorkspaceCompany,
  listWorkspaceMemberships,
} from "@/companies/_shared/workspace-company.repository";
import { CATEGORY_REGISTRY } from "@/generated/categories/registry";

import type { AgentEnvAvailability } from "../agent/availability/env-availability";
import { chatReachesInstances } from "../agent/chat/config";
import { readToolPreferences } from "../agent/chat/settings/ai-tool-policy";
import {
  isToolDiscoverable,
  isToolPinnedByDefault,
  mergeWebPins,
} from "../agent/chat/settings/tool-preferences";
import { THREAD_RENAME_ALIAS } from "../agent/chat/threads/rename/constants";
import { IMAGE_GEN_ALIAS } from "../agent/media/image-generation/constants";
import { scopedTranslation as imageGenTranslation } from "../agent/media/image-generation/i18n";
import {
  getBestImageGenModel,
  getImageGenModelById,
  imageGenModelsAcceptingReference,
} from "../agent/media/image-generation/models";
import {
  formatShortImagePromptLimits,
  getImagePromptLimit,
} from "../agent/media/image-generation/prompt-limits";
import { VIDEO_GEN_ALIAS } from "../agent/media/video-generation/constants";
import { scopedTranslation as videoGenTranslation } from "../agent/media/video-generation/i18n";
import {
  getBestVideoGenModel,
  getVideoGenModelById,
  videoGenModelRequiresImage,
} from "../agent/media/video-generation/models";
import { formatPromptChars } from "../agent/models/limits/prompt-limits";
import { ModelSelectionType } from "../agent/skills/enum";
import {
  getPreferredName,
  getPreferredToolName,
} from "../core/core-utils/path";
import { isAdminToolConfigured } from "../core/definition/admin-availability.server";
import type { CreateApiEndpointAny } from "../core/definition/endpoint-base";
import {
  enrichJsonSchemaFromFields,
  zodSchemaToJsonSchema,
} from "../core/definition/endpoint-to-metadata";
import type { EndpointMeta } from "../core/definition/endpoints-meta";
import { FieldUsage } from "../core/definition/enums";
import { addFieldDescriptions } from "../core/definition/field-descriptions";
import { coreClientEnv as envClient } from "../core/env-client";
import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "../core/execution-context";
import type { CountryLanguage } from "../core/i18n/core/config";
import { getLanguageFromLocale } from "../core/i18n/core/language-utils";
import { readInstallationModulePolicy } from "../core/installation-modules/store.server";
import { resolveEndpointAccessDenial } from "../core/permissions/denial-message";
import { permissionsRegistry } from "../core/permissions/registry";
import type { InferJwtPayloadTypeFromRoles } from "../core/route/handler-roles";
import { type ResponseType, success } from "../core/route/response.schema";
import { WidgetDataSchema } from "../core/utils/json";
import { parseError } from "../core/utils/parse-error";
import { Environment } from "../env/env-util";
import {
  filterUserPermissionRoles,
  PlatformMarker,
  UserPermissionRole,
  type UserPermissionRoleValue,
  type UserRoleValue,
} from "../identity/roles/enum";
import type { EndpointLogger } from "../logger/types";
import {
  chatMediaFieldTexts,
  withChatMediaExamples,
} from "../platforms/ai/chat-arguments";
import { dropEnumValues } from "../platforms/ai/tool-json-schema";
import { Platform } from "../platforms/platforms";
import { RunningTaskRegistry } from "../tasks/watchdog/registry";
import { generateSchemaForUsage } from "../unified-ui/_shared/utils";
import {
  buildAdminCatalogDestinations,
  buildLibraryCatalog,
  buildSidebarTools,
  getAdminCategoryLandings,
} from "./admin-catalog-model";
import { classifyAdminCatalog, getAdminToolRole } from "./admin-classification";
import { rankAdminTaskSearch } from "./admin-task-model";
import type {
  HelpGetRequestOutput,
  HelpGetResponseOutput,
  HelpToolMetadataSerialized,
  HelpToolParameters,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { isSelfCatalogActor, scopeToolsPageCatalog } from "./jobs";
import { readAccountPlan } from "./library/account-plan.server";
import { readHiddenAgentMenuRoutes } from "./library/agent-menus.server";
import { readHiddenCompanyMenuRoutes } from "./library/company-menus.server";
import { narrowPublicPins, resolveAgentPins } from "./repository/agent-pins";
import {
  buildCategories,
  filterCatalogCategory,
  filterMetaForUser,
  getCatalogOverview,
  getMetaPlatforms,
  getRecordSearchTargets,
  rankWorkspaceMatches,
  resolveEffectiveUser,
  searchCatalog,
} from "./repository/meta-filter";
import { loadEndpointsMeta } from "./repository/meta-loader";
import {
  COMPACT_CATEGORY_ONLY_THRESHOLD,
  COMPACT_DEFAULT_PAGE_SIZE,
  COMPACT_FULL_DETAIL_THRESHOLD,
  HUMAN_DEFAULT_PAGE_SIZE,
} from "./repository/paging";
import { getToolsFromRemoteInstance } from "./repository/remote";
import {
  loadEndpointForMeta,
  serializeMeta,
  serializeMetaMinimal,
} from "./repository/serialize";
import { isLauncherAppHidden } from "./shell/app-visibility";
import { toolNavigationScope } from "./sidebar-path";

function imageGenDetailHint(
  tool: EndpointMeta,
  platform: Platform,
  locale: CountryLanguage,
  user: InferJwtPayloadTypeFromRoles<readonly UserRoleValue[]>,
  availability: AgentEnvAvailability,
  unavailableModelIds: ReadonlySet<string>,
  toolExecutionContext?: ToolExecutionContext,
): string | undefined {
  if (
    platform !== Platform.AI ||
    (tool.toolName !== IMAGE_GEN_ALIAS &&
      !tool.aliases.includes(IMAGE_GEN_ALIAS))
  ) {
    return undefined;
  }
  const selection =
    toolExecutionContext?.resolvedMediaSelections?.imageGenModelSelection;
  const model =
    selection &&
    (getBestImageGenModel(selection, user, availability) ??
      (selection.selectionType === ModelSelectionType.MANUAL &&
      selection.manualModelId
        ? getImageGenModelById(selection.manualModelId)
        : undefined));
  const { t } = scopedTranslation.scopedT(locale);
  const shortCaps = formatShortImagePromptLimits(unavailableModelIds, {
    textOnly: (modelId) =>
      t("get.hints.imageShortCapTextOnly", { model: modelId }),
    editModel: (modelId, limit) =>
      t("get.hints.imageShortCapEditModel", {
        model: modelId,
        limit: formatPromptChars(limit, locale),
      }),
    group: (limit, models) =>
      t("get.hints.imageShortCapGroup", {
        limit: formatPromptChars(limit, locale),
        models,
      }),
    summary: (groups) => t("get.hints.imageShortCaps", { groups }),
  });
  if (!model) {
    return shortCaps ?? undefined;
  }
  const canEdit = model.inputs.includes("image");
  const createLimit = getImagePromptLimit(model.id, false);
  const editLimit = getImagePromptLimit(model.id, true);
  const parts = [
    canEdit && editLimit !== createLimit
      ? t("get.hints.imageDefaultCapsWithEdit", {
          model: model.id,
          limit: formatPromptChars(createLimit, locale),
          editLimit: formatPromptChars(editLimit, locale),
        })
      : t("get.hints.imageDefaultCap", {
          model: model.id,
          limit: formatPromptChars(createLimit, locale),
        }),
    shortCaps,
  ];
  if (!canEdit) {
    parts.push(
      imageGenTranslation
        .scopedT(locale)
        .t("post.errors.modelNoReferenceImage", {
          model: model.id,
          models: imageGenModelsAcceptingReference()
            .map((option) => option.id)
            .join(", "),
        }),
    );
  }
  return parts.filter(Boolean).join(" ");
}

function videoGenDetailHint(
  tool: EndpointMeta,
  platform: Platform,
  locale: CountryLanguage,
  user: InferJwtPayloadTypeFromRoles<readonly UserRoleValue[]>,
  availability: AgentEnvAvailability,
  toolExecutionContext?: ToolExecutionContext,
): string | undefined {
  if (
    platform !== Platform.AI ||
    (tool.toolName !== VIDEO_GEN_ALIAS &&
      !tool.aliases.includes(VIDEO_GEN_ALIAS))
  ) {
    return undefined;
  }
  const selection =
    toolExecutionContext?.resolvedMediaSelections?.videoGenModelSelection;
  if (!selection) {
    return undefined;
  }
  const model =
    getBestVideoGenModel(selection, user, availability) ??
    (selection.selectionType === ModelSelectionType.MANUAL &&
    selection.manualModelId
      ? getVideoGenModelById(selection.manualModelId)
      : undefined);
  if (!model) {
    return undefined;
  }
  const parts: string[] = [];
  if (videoGenModelRequiresImage(model.id)) {
    parts.push(
      `${videoGenTranslation
        .scopedT(locale)
        .t("post.errors.imageRequiredForModel", {
          model: model.name,
        })} Pass frameReferences: [{"url":"latest","role":"first"}] or ask for approval to pick a text-to-video model.`,
    );
  }
  const limits: string[] = [];
  if (model.supportedDurations?.length) {
    limits.push(
      `durations: ${model.supportedDurations.map((d) => `${d}s`).join(", ")}`,
    );
  }
  if (model.supportedResolutions?.length) {
    limits.push(`resolutions: ${model.supportedResolutions.join(", ")}`);
  }
  if (model.supportedAspectRatios?.length) {
    limits.push(`aspectRatios: ${model.supportedAspectRatios.join(", ")}`);
  }
  if (limits.length > 0) {
    parts.push(
      `Default video model (${model.id}) limits: ${limits.join("; ")}.`,
    );
  }
  return parts.length > 0 ? parts.join(" ") : undefined;
}

function detailModeHint(
  tool: EndpointMeta,
  platform: Platform,
  locale: CountryLanguage,
  user: InferJwtPayloadTypeFromRoles<readonly UserRoleValue[]>,
  availability: AgentEnvAvailability,
  unavailableModelIds: ReadonlySet<string>,
  toolExecutionContext?: ToolExecutionContext,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  if (
    platform === Platform.AI &&
    toolExecutionContext?.rootFolderId === DefaultFolderId.PUBLIC &&
    getPreferredName(tool.toolName) === THREAD_RENAME_ALIAS
  ) {
    return t("get.hints.detailModeDirect", { name: THREAD_RENAME_ALIAS });
  }
  const base = t("get.hints.detailMode", {
    name: tool.toolName,
    aliases:
      tool.aliases.length > 0
        ? t("get.hints.detailModeAliases", {
            aliases: tool.aliases.join(", "),
          })
        : "",
  });
  const imageHint = imageGenDetailHint(
    tool,
    platform,
    locale,
    user,
    availability,
    unavailableModelIds,
    toolExecutionContext,
  );
  const videoHint = videoGenDetailHint(
    tool,
    platform,
    locale,
    user,
    availability,
    toolExecutionContext,
  );
  return [base, imageHint, videoHint].filter(Boolean).join(" ");
}

/** A chat model reads the same media rules here as in its own tool schemas. */
function describeChatMediaFields(
  schema: NonNullable<HelpToolParameters>,
  toolName: string,
): void {
  const properties = z
    .record(z.string(), z.record(z.string(), WidgetDataSchema))
    .safeParse(schema["properties"]).data;
  if (!properties) {
    return;
  }
  for (const [field, description] of chatMediaFieldTexts(toolName)) {
    if (properties[field]) {
      properties[field] = { ...properties[field], description };
    }
  }
  schema["properties"] = properties;
}

/** Examples a chat model can copy: their files are never made-up links. */
function toolForPlatform(tool: EndpointMeta, platform: Platform): EndpointMeta {
  return platform === Platform.AI
    ? {
        ...tool,
        examples: withChatMediaExamples(
          getPreferredName(tool.toolName),
          tool.examples,
        ),
      }
    : tool;
}

/** Switched-off tools named in one tool-help hint. */
const SWITCHED_OFF_NAMES_LIMIT = 10;

export class HelpRepository {
  /** Surfaces that pay per token, so detail is rationed as the result set grows. */
  private static isCompactPlatform(platform: Platform): boolean {
    return (
      platform === Platform.AI ||
      platform === Platform.MCP ||
      platform === Platform.CRON
    );
  }

  private static getParameterSchema(
    endpoint: CreateApiEndpointAny,
    locale: CountryLanguage,
    platform: Platform,
    userRoles: readonly (typeof UserPermissionRoleValue)[],
    logger: EndpointLogger,
    unavailableModelIds: ReadonlySet<string>,
  ): HelpToolParameters | null {
    if (!endpoint.fields) {
      return null;
    }
    try {
      // AI/MCP consumers get the SAME schema the tools-loader exposes:
      // fields with hiddenForPlatforms[AI] are stripped. Advertising a field
      // the executor then silently drops (validation strips it, fieldDefaults
      // fill the favorite's value) sends the model into doomed retries — e.g.
      // generate_video's model param: the AI picked a valid i2v model, the
      // request ran with the favorite's t2v default and failed upstream.
      // Non-compact (human) consumers see the schema for their OWN real platform.
      const schemaPlatform = HelpRepository.isCompactPlatform(platform)
        ? Platform.AI
        : platform;
      const requestDataSchema: z.ZodTypeAny = generateSchemaForUsage(
        endpoint.fields,
        FieldUsage.RequestData,
        userRoles,
        schemaPlatform,
      );
      const urlPathParamsSchema: z.ZodTypeAny = generateSchemaForUsage(
        endpoint.fields,
        FieldUsage.RequestUrlParams,
        userRoles,
        schemaPlatform,
      );
      const combinedShape: Record<string, z.ZodTypeAny> = {};
      if (requestDataSchema instanceof z.ZodObject) {
        Object.assign(combinedShape, requestDataSchema.shape);
      }
      if (urlPathParamsSchema instanceof z.ZodObject) {
        Object.assign(combinedShape, urlPathParamsSchema.shape);
      }
      if (Object.keys(combinedShape).length === 0) {
        return null;
      }
      const schemaParsed = z
        .record(z.string(), WidgetDataSchema)
        .safeParse(zodSchemaToJsonSchema(z.object(combinedShape)));
      if (!schemaParsed.success) {
        return null;
      }
      const schema = schemaParsed.data;
      // Model / voice ids no configured provider can serve are not offered.
      dropEnumValues(schema, unavailableModelIds);

      const enrichFields: Record<string, { fieldType?: string }> = {};
      if (
        endpoint.fields &&
        typeof endpoint.fields === "object" &&
        "children" in endpoint.fields &&
        endpoint.fields.children &&
        typeof endpoint.fields.children === "object"
      ) {
        const childrenParsed = z
          .record(z.string(), z.object({ fieldType: z.string().optional() }))
          .safeParse(endpoint.fields.children);
        if (childrenParsed.success) {
          for (const [k, v] of Object.entries(childrenParsed.data)) {
            if (v.fieldType !== undefined) {
              enrichFields[k] = { fieldType: v.fieldType };
            }
          }
        }
      }
      enrichJsonSchemaFromFields(schema, enrichFields);

      if (locale) {
        const scoped = endpoint.scopedTranslation.scopedT(locale);
        addFieldDescriptions(schema, endpoint.fields, (key) => scoped.t(key));
      }
      if (platform === Platform.AI) {
        describeChatMediaFields(schema, getPreferredToolName(endpoint));
      }

      if ("~standard" in schema) {
        const clean: Record<string, (typeof schema)[string]> = {};
        for (const [k, v] of Object.entries(schema)) {
          if (k !== "~standard") {
            clean[k] = v;
          }
        }
        return clean;
      }
      return schema;
    } catch (e) {
      logger.error(
        "[getParameterSchema] caught error for",
        parseError(e),
        endpoint.path,
      );
      return null;
    }
  }

  /** The company somebody works in on this device. */
  static async currentCompanyId(userId: string): Promise<string | undefined> {
    const company = await currentWorkspaceCompany(
      userId,
      await listWorkspaceMemberships(userId),
    );
    return company?.id;
  }

  static async getTools(
    data: HelpGetRequestOutput,
    user: InferJwtPayloadTypeFromRoles<readonly UserRoleValue[]>,
    locale: CountryLanguage,
    platform: Platform,
    logger: EndpointLogger,
    toolExecutionContext?: ToolExecutionContext,
  ): Promise<ResponseType<HelpGetResponseOutput>> {
    if (data.modulePolicy === true) {
      const { disabled } = await readInstallationModulePolicy();
      return success({
        tools: [],
        totalCount: 0,
        matchedCount: 0,
        disabledModules: [...disabled],
      });
    }

    // Three distinct output paths, one definition. Each shows/requires only what
    // its surface needs:
    //   - compact (AI + MCP + CRON): token-lean, gradual detail as results shrink
    //   - cli: full per-tool detail, no web stats/pin machinery
    //   - web (everything else): rich stats, pin tabs, category-first browsing
    // Compact wins even for admin: an admin inspecting `--platform=ai` must see
    // exactly what the AI consumer receives, not the web stats view.
    const isCompact = HelpRepository.isCompactPlatform(platform);

    // Remote instance tool discovery - bypass local registry
    if (data.instanceId) {
      // The local instance's own name resolves to the local listing — callers
      // (and models) may address the instance explicitly.
      const { RemoteConnectionRepository: SelfRepo } =
        await import("../remote-connection/repository");
      const selfInstanceId = user.isPublic
        ? SelfRepo.deriveDefaultSelfInstanceId()
        : await SelfRepo.getLocalInstanceId(user.id);
      if (data.instanceId !== selfInstanceId) {
        if (
          platform === Platform.AI &&
          toolExecutionContext &&
          !chatReachesInstances(toolExecutionContext)
        ) {
          return success({
            tools: [],
            totalCount: 0,
            matchedCount: 0,
            hint: scopedTranslation
              .scopedT(locale)
              .t("get.hints.instancesPrivateChatOnly"),
          });
        }
        return getToolsFromRemoteInstance(
          data.instanceId,
          data,
          user,
          locale,
          platform,
          logger,
          isCompact,
          toolExecutionContext?.abortSignal,
        );
      }
    }

    const { t } = scopedTranslation.scopedT(locale);

    const isAdmin =
      !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
    const isCli =
      platform === Platform.CLI || platform === Platform.CLI_PACKAGE;
    const isWebPlatform = !isCompact && !isCli;
    const userRoles = filterUserPermissionRoles(user.roles);
    // A normal workspace or category only needs metadata. Resolve live model
    // availability once if this request actually expands a parameter schema.
    let availabilityPromise: Promise<AgentEnvAvailability> | undefined;
    const envAvailability = (): Promise<AgentEnvAvailability> =>
      (availabilityPromise ??=
        import("../agent/availability/env-availability").then((environment) =>
          environment.getEnvAvailability(),
        ));
    let modelIds: Promise<ReadonlySet<string>> | undefined;
    const unavailableModelIds = (): Promise<ReadonlySet<string>> =>
      (modelIds ??= Promise.all([
        envAvailability(),
        import("../agent/models/all-models"),
      ]).then(([availability, models]) =>
        models.getUnavailableModelIds(availability),
      ));

    const effectivePageSize =
      data.pageSize ??
      (isCompact ? COMPACT_DEFAULT_PAGE_SIZE : HUMAN_DEFAULT_PAGE_SIZE);
    const currentPage = data.page ?? 1;

    const isDev = envClient.NODE_ENV !== Environment.PRODUCTION;
    const currentEnv: "development" | "production" = isDev
      ? "development"
      : "production";

    // Load only the locale we need.
    // Meta is generated per language; any country variant reads its language.
    const language = getLanguageFromLocale(locale);
    const endMetadataLoad = RunningTaskRegistry.beginPhase(
      `help:metadata-import:${language}`,
    );
    const [metaModule, { disabled }] = await Promise.all([
      loadEndpointsMeta(language).finally(endMetadataLoad),
      readInstallationModulePolicy(),
    ]);
    if (data.toolName && disabled.size > 0) {
      const name = getPreferredName(data.toolName.trim()).toLowerCase();
      const exactMatch = metaModule.endpointsMeta.find(
        ({ toolName, aliases }) =>
          toolName.toLowerCase() === name ||
          aliases.some((alias) => alias.toLowerCase() === name),
      );
      if (exactMatch) {
        const access = permissionsRegistry.validateEndpointAccess(
          exactMatch,
          user,
          platform,
          { disabledModules: disabled },
        );
        if (
          !access.allowed &&
          access.denial.cause === "installationModuleDisabled"
        ) {
          return success({
            tools: [],
            totalCount: 0,
            matchedCount: 0,
            hint: resolveEndpointAccessDenial(access.denial, locale).message,
          });
        }
      }
    }
    let allMeta = permissionsRegistry
      .filterByInstallationModules(metaModule.endpointsMeta, disabled)
      .filter(isAdminToolConfigured);
    // Tools this caller could use, left out only because the skill, favorite or
    // run lists others. A list that was merely shorter read as "does not exist"
    // and the model sent the user into a dead end (T-250: ai-run).
    let switchedOff: EndpointMeta[] = [];
    if (platform === Platform.AI && toolExecutionContext) {
      if (toolExecutionContext.rootFolderId === DefaultFolderId.PUBLIC) {
        const { readThreadForRenamePrompt } =
          await import("../agent/chat/threads/rename/prompt-access");
        const thread = await readThreadForRenamePrompt(
          toolExecutionContext.threadId,
          user,
          logger,
          locale,
        );
        if (thread?.rootFolderId !== DefaultFolderId.PUBLIC) {
          allMeta = allMeta.filter(
            ({ toolName }) =>
              getPreferredName(toolName) !== THREAD_RENAME_ALIAS,
          );
        }
      }
      const { resolveAgentContext } =
        await import("../agent/skills/resolve/resolve-context");
      const context = await resolveAgentContext({
        favoriteId: toolExecutionContext.favoriteId,
        memoryDisabled: toolExecutionContext.memoryDisabled,
        startedInPublic: toolExecutionContext.startedInPublic,
        skillId: toolExecutionContext.skillId,
        availableToolsOverride: toolExecutionContext.availableToolsOverride,
        pinnedToolsOverride: toolExecutionContext.pinnedToolsOverride,
        rootFolderId: toolExecutionContext.rootFolderId,
        user,
        logger,
      });
      const allowed =
        context.availableTools &&
        new Set(
          context.availableTools.map(({ toolId }) => getPreferredName(toolId)),
        );
      const permitted = allMeta.filter(
        ({ toolName }) =>
          !context.deniedToolIds.has(getPreferredName(toolName)),
      );
      allMeta = permitted.filter(
        ({ toolName }) => !allowed || allowed.has(getPreferredName(toolName)),
      );
      if (allowed) {
        switchedOff = filterMetaForUser(permitted, platform, user).filter(
          ({ toolName }) => !allowed.has(getPreferredName(toolName)),
        );
      }
    }
    const switchedOffHint = (search?: string): string => {
      const needle = search?.toLowerCase().trim();
      const exact = needle
        ? switchedOff.filter(
            ({ toolName, aliases }) =>
              toolName.toLowerCase() === needle ||
              aliases.some((alias) => alias.toLowerCase() === needle),
          )
        : [];
      const matches =
        needle && exact.length === 0
          ? searchCatalog(switchedOff, needle, (tool) => tool.toolName)
          : exact;
      if (switchedOff.length === 0 || (needle && matches.length === 0)) {
        return "";
      }
      const what = needle
        ? t("get.hints.switchedOffMatch", {
            names: matches
              .slice(0, SWITCHED_OFF_NAMES_LIMIT)
              .map((tool) => getPreferredName(tool.toolName))
              .join(", "),
          })
        : t("get.hints.switchedOffCount", { count: switchedOff.length });
      const how = toolExecutionContext?.availableToolsOverride
        ? t("get.hints.switchedOffByRun")
        : user.isPublic
          ? ""
          : t("get.hints.switchedOffHow");
      return ` ${what}${how ? ` ${how}` : ""}`;
    };

    // Discovery platform - what platform context are we listing tools for?
    // Compact (AI/MCP/CRON): always the actual platform so counts/filtering match
    //   exactly what that surface exposes — including for admins inspecting it.
    // Admin web UI: CLI (broadest platform) so all tools are visible for inspection;
    //   the web platform would silently drop WEB_OFF tools, making "All" misleadingly small.
    // Non-admins on web/CLI: their actual calling platform.
    const discoveryPlatform: Platform = isCompact
      ? platform
      : isAdmin && !data.viewAsRole
        ? Platform.CLI
        : platform;

    // View-as-role: admin can impersonate a lower role to see what that role sees
    const viewAsRole = isAdmin ? data.viewAsRole : undefined;
    const effectiveUser = resolveEffectiveUser(user, viewAsRole);
    const toolsPageNavigation =
      isWebPlatform &&
      data.catalogNavigation &&
      data.statsFilter !== "chat" &&
      data.statsFilter !== "chatPinned" &&
      data.statsFilter !== "chatHidden";
    const requestedCompanyId = data.catalogCompanyId;
    const confirmedCompany =
      toolsPageNavigation &&
      requestedCompanyId &&
      !data.instanceId &&
      !viewAsRole &&
      !effectiveUser.isPublic
        ? await listWorkspaceMemberships(effectiveUser.id)
            .then((companies) =>
              companies.find(({ id }) => id === requestedCompanyId),
            )
            .catch((error: Error) => {
              logger.error(
                "Unable to resolve the Library company",
                parseError(error),
              );
              return undefined;
            })
        : undefined;
    if (toolsPageNavigation) {
      allMeta = scopeToolsPageCatalog(
        allMeta,
        effectiveUser,
        confirmedCompany?.role,
      );
    }

    // Filter meta by platform + user roles
    const filteredByPlatform = filterMetaForUser(
      allMeta,
      discoveryPlatform,
      effectiveUser,
    );
    const permittedWebMeta = !isCompact
      ? filterMetaForUser(allMeta, Platform.NEXT_PAGE, effectiveUser)
      : [];
    const webMeta =
      isAdmin && isWebPlatform && !viewAsRole
        ? classifyAdminCatalog(permittedWebMeta, CATEGORY_REGISTRY)
        : permittedWebMeta;
    const allowedForProduction = (tool: EndpointMeta): boolean =>
      !isAdmin ||
      !data.includeProdOnly ||
      !tool.allowedRoles.includes(PlatformMarker.PRODUCTION_OFF);
    const webCatalog = webMeta.filter(allowedForProduction);

    const allAccessibleMeta =
      isAdmin && isWebPlatform
        ? [
            ...new Map(
              [...webMeta, ...filteredByPlatform].map((tool) => [
                tool.toolName,
                tool,
              ]),
            ).values(),
          ]
        : filteredByPlatform;
    const scopedToolIds =
      toolsPageNavigation &&
      (effectiveUser.isPublic || isSelfCatalogActor(effectiveUser))
        ? new Set(
            allAccessibleMeta.flatMap(({ toolName, aliases }) =>
              [toolName, ...aliases].map(getPreferredName),
            ),
          )
        : undefined;
    const isInCatalogScope = (id: string): boolean =>
      scopedToolIds?.has(getPreferredName(id)) ?? true;

    // Admin platform badges - derived directly from allowedRoles in meta.
    // Web/CLI admin only: compact (AI/MCP) consumers don't get the 10-entry
    // platforms array per tool — pure token bloat for an AI tool list.
    const getToolPlatforms = (tool: EndpointMeta): Platform[] | undefined => {
      if (!isAdmin || isCompact) {
        return undefined;
      }
      return getMetaPlatforms(tool.allowedRoles);
    };

    // MCP_VISIBLE is only for the MCP server's own tools/list protocol response
    // (platforms/mcp/server/protocol-handler.ts). The help tool shows every tool
    // accessible on the requested platform — MCP_OFF tools are excluded by
    // filterMetaForUser via checkPlatformAccess, but MCP_VISIBLE is not a filter
    // here: it's a pin that controls auto-discovery, not execution access.
    let platformFilteredMeta = allAccessibleMeta.filter(allowedForProduction);
    const totalCount = platformFilteredMeta.length;

    // statsFilter: web platforms (NEXT_PAGE, NEXT_API, TRPC, FRAME, ELECTRON) default to "pinned"
    // to avoid loading all tools unnecessarily in the web UI.
    // Compact platforms (AI/MCP/CRON) and CLI default to "all" - no pinned filtering needed.
    const requestedFilter =
      data.statsFilter ??
      (isWebPlatform ? (isAdmin ? "webPinned" : "pinned") : "all");
    const statsFilter =
      viewAsRole &&
      (requestedFilter === "all" ||
        requestedFilter === "cliAllowed" ||
        requestedFilter === "mcpPinned" ||
        requestedFilter === "mcpAllowed" ||
        requestedFilter === "hidden")
        ? "web"
        : requestedFilter;

    // aiMeta: always AI-platform tools for the current user's role — independent of any
    // admin platformFilter. Used for AI pin/allowed counts and stats, and as the fallback
    // cascade base when pin resolution fails.
    const aiMeta = filterMetaForUser(allMeta, Platform.AI, effectiveUser);

    const pins =
      !isCompact && !user.isPublic
        ? await resolveAgentPins({
            allMeta,
            aiMeta,
            webMeta,
            effectiveUser,
            user,
            viewAsRole,
            statsFilter,
            isAdmin: isAdmin && !viewAsRole,
            chatContext: isWebPlatform ? data : undefined,
            logger,
          })
        : null;
    if (pins?.filteredMeta) {
      platformFilteredMeta = pins.filteredMeta.filter(allowedForProduction);
    } else if (statsFilter === "web" || statsFilter === "webPinned") {
      platformFilteredMeta = webCatalog;
    }
    if (!isCompact && (user.isPublic || !pins?.filteredMeta)) {
      platformFilteredMeta =
        (await narrowPublicPins(
          platformFilteredMeta,
          effectiveUser,
          statsFilter,
        )) ?? platformFilteredMeta;
    }

    const prefs = pins?.toolPreferences ?? {};
    const categoriesByKey = new Map(
      CATEGORY_REGISTRY.map(({ key, navigation }) => [key, navigation]),
    );
    const discoverable = (
      tools: EndpointMeta[],
      surface: "web" | "chat",
    ): EndpointMeta[] =>
      tools.filter((tool) =>
        isToolDiscoverable(tool, categoriesByKey.get(tool.category), surface),
      );
    const eligibleWeb = isWebPlatform ? discoverable(webCatalog, "web") : [];
    const hiddenWeb = eligibleWeb.filter(
      (tool) => prefs.webHidden?.[getPreferredName(tool.toolName)],
    );
    const visibleWeb = eligibleWeb.filter(
      (tool) => !prefs.webHidden?.[getPreferredName(tool.toolName)],
    );
    const chatView =
      statsFilter === "chat" ||
      statsFilter === "chatPinned" ||
      statsFilter === "chatHidden";
    const usesNavigation =
      isWebPlatform && (data.catalogNavigation || chatView);
    const eligibleChat = isWebPlatform
      ? discoverable(aiMeta.filter(allowedForProduction), "chat")
      : [];
    const hiddenChat = eligibleChat.filter(
      (tool) => prefs.chatHidden?.[getPreferredName(tool.toolName)],
    );
    const visibleChat = eligibleChat.filter(
      (tool) => !prefs.chatHidden?.[getPreferredName(tool.toolName)],
    );
    const webPinIds = new Set(
      mergeWebPins(
        pins?.legacyWebPins ??
          eligibleWeb
            .filter((tool) =>
              isToolPinnedByDefault(
                tool,
                categoriesByKey.get(tool.category),
                "web",
                effectiveUser,
              ),
            )
            .map(({ toolName }) => toolName),
        prefs.webPins,
      ),
    );
    const chatPinIds = new Set(
      visibleChat
        .filter(
          (tool) =>
            prefs.chatPins?.[getPreferredName(tool.toolName)] ??
            isToolPinnedByDefault(
              tool,
              categoriesByKey.get(tool.category),
              "chat",
              effectiveUser,
            ),
        )
        .map(({ toolName }) => getPreferredName(toolName)),
    );

    if (usesNavigation) {
      if (statsFilter === "web") {
        platformFilteredMeta = visibleWeb;
      } else if (statsFilter === "webPinned") {
        platformFilteredMeta = visibleWeb.filter((tool) =>
          webPinIds.has(getPreferredName(tool.toolName)),
        );
      } else if (statsFilter === "hidden") {
        platformFilteredMeta = hiddenWeb;
      } else if (statsFilter === "chat") {
        platformFilteredMeta = visibleChat;
      } else if (statsFilter === "chatPinned") {
        platformFilteredMeta = visibleChat.filter((tool) =>
          chatPinIds.has(getPreferredName(tool.toolName)),
        );
      } else if (statsFilter === "chatHidden") {
        platformFilteredMeta = hiddenChat;
      } else {
        platformFilteredMeta = platformFilteredMeta.filter(
          (tool) => !prefs.webHidden?.[getPreferredName(tool.toolName)],
        );
      }
    }
    const recordSearchTargets =
      isAdmin && isWebPlatform && !viewAsRole
        ? getRecordSearchTargets(CATEGORY_REGISTRY, visibleWeb)
        : undefined;
    const catalogOverview =
      isAdmin && isWebPlatform && !viewAsRole
        ? getCatalogOverview(CATEGORY_REGISTRY, visibleWeb)
        : undefined;
    const landings =
      isAdmin && isWebPlatform && !viewAsRole
        ? getAdminCategoryLandings(CATEGORY_REGISTRY, visibleWeb, locale)
        : undefined;

    const navigationMeta = isWebPlatform
      ? {
          navigationScope: toolNavigationScope({ ...data, viewAsRole }, user),
          navigationViewerRoles: userRoles,
          navigationCategories: buildCategories(
            chatView ? visibleChat : platformFilteredMeta,
            true,
          ),
          webCategories: buildCategories(visibleWeb, true),
          navigationPins: {
            web: [...webPinIds].filter(isInCatalogScope),
            chat: [...chatPinIds].filter(isInCatalogScope),
          },
          aiAvailableToolIds: pins?.aiAvailableToolIds,
          adminCatalogDestinations: buildAdminCatalogDestinations(
            webCatalog,
            new Set(visibleWeb.map(({ toolName }) => toolName)),
          ),
        }
      : {};
    const adminMeta =
      isAdmin && !isCompact
        ? {
            currentPlatform: platform,
            currentEnv,
            adminCategoryLandings: landings,
            sidebarTools: landings && buildSidebarTools(landings, visibleWeb),
          }
        : {};

    const adminTasksEnabled =
      isAdmin && isWebPlatform && data.catalogNavigation && !viewAsRole;
    const showLibrary = usesNavigation && !chatView && !effectiveUser.isPublic;
    const accountPlan =
      showLibrary &&
      data.includeAccountPlan &&
      !data.instanceId &&
      !data.toolName &&
      !viewAsRole &&
      !user.isPublic &&
      isSelfCatalogActor(user, confirmedCompany !== undefined)
        ? await readAccountPlan(user.id, logger)
        : undefined;
    const hiddenMenuRoutes = showLibrary
      ? await Promise.all([
          confirmedCompany
            ? readHiddenCompanyMenuRoutes(confirmedCompany.id)
            : [],
          isAdmin ? readHiddenAgentMenuRoutes() : [],
        ])
          .then((routes) => routes.flat())
          .catch((error: Error) => {
            logger.error(
              "Unable to resolve menu availability",
              parseError(error),
            );
            return [];
          })
      : [];
    const appPreferences =
      !viewAsRole && platform === Platform.MCP
        ? await readToolPreferences(user)
        : isCli || showLibrary
          ? prefs
          : undefined;
    const hiddenAppKeys = appPreferences?.webAppHidden
      ? CATEGORY_REGISTRY.filter(({ key }) =>
          isLauncherAppHidden(appPreferences.webAppHidden, key),
        ).map(({ key }) => key)
      : undefined;
    const catalogMeta = {
      ...(hiddenAppKeys?.length && { hiddenAppKeys }),
      ...navigationMeta,
      ...adminMeta,
      ...(usesNavigation &&
        !chatView && { catalogCheckedAt: new Date().toISOString() }),
      accountPlan,
      ...(showLibrary && {
        libraryCatalog: {
          ...buildLibraryCatalog({
            visibleTools: visibleWeb,
            categories: CATEGORY_REGISTRY,
            user: effectiveUser,
            companyId: confirmedCompany?.id,
            companyRole: confirmedCompany?.role,
            locale,
          }),
          ...(hiddenMenuRoutes.length > 0 && { hiddenMenuRoutes }),
          ...(disabled.size > 0 && {
            closedApps: CATEGORY_REGISTRY.filter(
              ({ appLinkModule }) =>
                appLinkModule !== undefined && disabled.has(appLinkModule),
            ).map(({ key }) => key),
          }),
        },
      }),
    };

    // Web-only: server-computed counts for the pinned/allowed/all filter tabs.
    // allAiToolIds: flat list of all AI-platform tool names — used by the widget when
    // materializing from null (favorite has no explicit allowlist yet).
    // skillPinnedDefault: skill's pinnedTools (null = no skill restriction → use role defaults).
    // skillAllowedDefault: skill's availableTools (null = all tools allowed).
    const statsMeta = !isCompact
      ? {
          pinnedCount: pins?.pinnedCount,
          allowedCount: pins?.allowedCount,
          webPinnedCount: isWebPlatform
            ? visibleWeb.filter((tool) =>
                webPinIds.has(getPreferredName(tool.toolName)),
              ).length
            : pins?.webPinnedCount,
          ...(isAdmin && {
            cliAllowedCount: pins?.cliAllowedCount,
            mcpPinnedCount: pins?.mcpPinnedCount,
            mcpAllowedCount: pins?.mcpAllowedCount,
          }),
          allAiToolIds: (pins?.aiMetaForStats ?? aiMeta).map((m) => m.toolName),
          skillPinnedDefault:
            pins?.pinnedBase?.map((e) => e.toolId).filter(isInCatalogScope) ??
            null,
          skillAllowedDefault:
            pins?.cascadeBase?.map((e) => e.toolId).filter(isInCatalogScope) ??
            null,
        }
      : {};

    // Detail mode - single tool with full parameter schema
    if (data.toolName) {
      const needle = getPreferredName(data.toolName.trim()).toLowerCase();
      // Use allAccessibleMeta (pre-statsFilter) so detail lookups work for any accessible tool,
      // not just the ones currently pinned/allowed in the active list view.
      const matchedTool = allAccessibleMeta
        .filter(allowedForProduction)
        .find(
          (m) =>
            m.toolName.toLowerCase() === needle ||
            (m.aliases.length > 0 && m.aliases[0].toLowerCase() === needle) ||
            m.aliases.some((a) => a.toLowerCase() === needle),
        );
      if (!matchedTool) {
        return success({
          tools: [] satisfies HelpToolMetadataSerialized[],
          totalCount,
          matchedCount: 0,
          hint:
            switchedOffHint(data.toolName).trim() ||
            t("get.hints.toolNotFound", { name: data.toolName }),
          ...catalogMeta,
          ...statsMeta,
        });
      }
      const endpoint = await loadEndpointForMeta(matchedTool);
      const parameters = endpoint
        ? (HelpRepository.getParameterSchema(
            endpoint,
            locale,
            platform,
            userRoles,
            logger,
            await unavailableModelIds(),
          ) ?? undefined)
        : undefined;
      return success({
        tools: [
          serializeMeta(
            toolForPlatform(matchedTool, platform),
            parameters,
            true,
            getToolPlatforms(matchedTool),
            isCompact,
          ),
        ],
        totalCount,
        matchedCount: 1,
        hint: detailModeHint(
          matchedTool,
          platform,
          locale,
          user,
          await envAvailability(),
          platform === Platform.AI ? await unavailableModelIds() : new Set(),
          toolExecutionContext,
        ),
        ...catalogMeta,
        ...statsMeta,
      });
    }

    const query = data.query?.toLowerCase().trim();
    const category = data.category?.toLowerCase().trim();
    const searchWebCatalog =
      isWebPlatform && statsFilter === "webPinned" && !!query;

    // Auto-upgrade to detail mode on exact name/alias match.
    // Uses allAccessibleMeta (pre-statsFilter) so exact lookups work even for
    // tools excluded from the current stats view (e.g. AI_TOOL_OFF tools when
    // statsFilter="all" replaces platformFilteredMeta with aiMeta).
    if (query && !category && !isWebPlatform) {
      const exactMatch = allAccessibleMeta.find(
        (m) =>
          m.toolName.toLowerCase() === query ||
          m.aliases.some((a) => a.toLowerCase() === query),
      );
      if (exactMatch) {
        const endpoint = await loadEndpointForMeta(exactMatch);
        const parameters = endpoint
          ? (HelpRepository.getParameterSchema(
              endpoint,
              locale,
              platform,
              userRoles,
              logger,
              await unavailableModelIds(),
            ) ?? undefined)
          : undefined;
        return success({
          tools: [
            serializeMeta(
              toolForPlatform(exactMatch, platform),
              parameters,
              true,
              getToolPlatforms(exactMatch),
              isCompact,
            ),
          ],
          totalCount,
          matchedCount: 1,
          hint: detailModeHint(
            exactMatch,
            platform,
            locale,
            user,
            await envAvailability(),
            platform === Platform.AI ? await unavailableModelIds() : new Set(),
            toolExecutionContext,
          ),
          ...catalogMeta,
          ...statsMeta,
        });
      }
    }

    let filtered = filterCatalogCategory(
      searchWebCatalog
        ? usesNavigation
          ? visibleWeb
          : webCatalog
        : platformFilteredMeta,
      category,
      data.subCategory,
      isWebPlatform &&
        (usesNavigation || statsFilter === "web" || !!data.subCategory),
    );

    let adminTaskSearch: HelpGetResponseOutput["adminTaskSearch"];
    if (query) {
      if (searchWebCatalog && !usesNavigation && isAdmin && !viewAsRole) {
        filtered = filtered.filter((tool) => !tool.admin?.hidden);
      }
      const candidates = filtered;
      filtered = searchCatalog(candidates, query, (tool) => tool.toolName);
      if (
        isWebPlatform &&
        (statsFilter === "web" || searchWebCatalog) &&
        isAdmin &&
        !viewAsRole
      ) {
        filtered = rankWorkspaceMatches(filtered, query);
        if (adminTasksEnabled) {
          const ranked = rankAdminTaskSearch(candidates, filtered, query, t);
          filtered = ranked.tools;
          adminTaskSearch = { query, matches: ranked.matches };
        }
      }
    }

    if (usesNavigation && statsFilter === "web" && category && !query) {
      const landing = Object.entries(landings ?? {}).find(
        ([key]) => key.toLowerCase() === category,
      )?.[1];
      const promoted =
        !data.subCategory && landing
          ? new Set(
              [...landing.destinations, ...landing.actions].map(({ alias }) =>
                getPreferredName(alias),
              ),
            )
          : undefined;
      filtered = filtered.filter((tool) => {
        const role = getAdminToolRole(tool);
        const standaloneAction =
          role === "record" &&
          tool.admin?.role !== "record" &&
          !tool.path.some((segment) => segment.startsWith("["));
        return (
          (role === "destination" || role === "create" || standaloneAction) &&
          !promoted?.has(getPreferredName(tool.toolName))
        );
      });
    }

    // Web: if no filters at all (no query, no category, no toolName), return categories only.
    // This lets the sidebar start page show folders without loading every tool.
    // CLI/compact platforms skip this to preserve existing "return everything" behaviour.
    const hasFilters =
      !!(query ?? category ?? data.toolName) ||
      statsFilter === "pinned" ||
      statsFilter === "webPinned" ||
      statsFilter === "web" ||
      statsFilter === "hidden" ||
      chatView ||
      statsFilter === "allowed" ||
      statsFilter === "all" ||
      statsFilter === "cliAllowed" ||
      statsFilter === "mcpPinned" ||
      statsFilter === "mcpAllowed";

    // Categories always reflect the active filtered set (statsFilter + query + category).
    // Computed from `filtered` so counts stay aligned regardless of which view is active.
    const categories = buildCategories(filtered);

    // When every matched tool shares one category, that category is constant —
    // for compact (AI/MCP) drop it from each tool AND from the (single-entry)
    // categories array. The hint still names the filter context.
    const singleCategory = isCompact && categories.length === 1;

    if (!hasFilters && !isCompact && !isCli) {
      return success({
        tools: [] satisfies HelpToolMetadataSerialized[],
        totalCount,
        matchedCount: 0,
        categories,
        ...catalogMeta,
        ...statsMeta,
      });
    }

    // Sort by category (A-Z), then by tool name (A-Z) within each category
    if (!query) {
      filtered = filtered.toSorted(
        (a, b) =>
          a.category.localeCompare(b.category) ||
          a.title.localeCompare(b.title, locale),
      );
    }

    const matchedCount = filtered.length;
    const totalPages = Math.ceil(matchedCount / effectivePageSize);
    const safePage = Math.min(currentPage, Math.max(1, totalPages));
    const offset = (safePage - 1) * effectivePageSize;
    const pageSlice = filtered.slice(offset, offset + effectivePageSize);

    if (isCompact) {
      if (matchedCount === 0) {
        return success({
          tools: [] satisfies HelpToolMetadataSerialized[],
          totalCount,
          matchedCount,
          categories,
          hint: switchedOffHint(query).trim() || t("get.hints.noToolsMatched"),
          ...catalogMeta,
        });
      }
      if (matchedCount <= COMPACT_FULL_DETAIL_THRESHOLD) {
        const tools: HelpToolMetadataSerialized[] = await Promise.all(
          pageSlice.map(async (m) => {
            const endpoint = await loadEndpointForMeta(m);
            const parameters = endpoint
              ? (HelpRepository.getParameterSchema(
                  endpoint,
                  locale,
                  platform,
                  userRoles,
                  logger,
                  await unavailableModelIds(),
                ) ?? undefined)
              : undefined;
            return serializeMeta(
              toolForPlatform(m, platform),
              parameters,
              true,
              getToolPlatforms(m),
              true, // compact=true (we're inside isCompact block)
              singleCategory,
            );
          }),
        );
        return success({
          tools,
          totalCount,
          matchedCount,
          hint:
            t("get.hints.compactFullSchema", { count: matchedCount }) +
            switchedOffHint(query),
          ...catalogMeta,
        });
      }
      // Above COMPACT_CATEGORY_ONLY_THRESHOLD: return only categories, no tool
      // names (saves tokens). Only for an unnarrowed listing: a caller that
      // already passed category/subCategory asked for that category's tools, so
      // it gets the paged names list below (with the sub-category breakdown)
      // instead of a hint to narrow by the category it just named.
      const narrowedByCategory = !!category || !!data.subCategory;
      if (
        matchedCount > COMPACT_CATEGORY_ONLY_THRESHOLD &&
        !narrowedByCategory
      ) {
        return success({
          tools: [] satisfies HelpToolMetadataSerialized[],
          totalCount,
          matchedCount,
          categories,
          hint:
            t("get.hints.compactCategoryOnly", {
              matched: matchedCount,
              categories: categories.length,
              listThreshold: COMPACT_CATEGORY_ONLY_THRESHOLD,
              detailThreshold: COMPACT_FULL_DETAIL_THRESHOLD,
            }) + switchedOffHint(query),
          ...catalogMeta,
        });
      }
      // Between COMPACT_FULL_DETAIL_THRESHOLD and COMPACT_CATEGORY_ONLY_THRESHOLD: show tool names
      const paginationHint =
        totalPages > 1
          ? t("get.hints.pagination", {
              page: safePage,
              total: totalPages,
              next: safePage + 1,
            })
          : "";
      return success({
        tools: pageSlice.map((m) =>
          serializeMetaMinimal(
            m,
            getToolPlatforms(m),
            true, // compact=true
            singleCategory,
          ),
        ),
        totalCount,
        matchedCount,
        // Drop the categories array when it would just echo the single category
        // the caller already filtered by; keep it when the result spans several
        // pages, where its sub-category breakdown is how the caller narrows.
        ...(singleCategory && totalPages <= 1 ? {} : { categories }),
        hint:
          t("get.hints.compactList", {
            matched: matchedCount,
            detailThreshold: COMPACT_FULL_DETAIL_THRESHOLD,
            pagination: paginationHint,
          }) + switchedOffHint(query),
        // Pagination metadata only when it carries signal (more than one page).
        ...(totalPages > 1
          ? { currentPage: safePage, effectivePageSize, totalPages }
          : {}),
        ...catalogMeta,
      });
    }

    // CLI only: auto-upgrade to full detail when result set is small enough.
    // Web skips this — parameter schemas are only needed for CLI/AI/MCP consumers.
    if (isCli && matchedCount <= COMPACT_FULL_DETAIL_THRESHOLD) {
      const tools: HelpToolMetadataSerialized[] = await Promise.all(
        pageSlice.map(async (m) => {
          const endpoint = await loadEndpointForMeta(m);
          const parameters = endpoint
            ? (HelpRepository.getParameterSchema(
                endpoint,
                locale,
                platform,
                userRoles,
                logger,
                await unavailableModelIds(),
              ) ?? undefined)
            : undefined;
          return serializeMeta(m, parameters, true, getToolPlatforms(m));
        }),
      );
      return success({
        tools,
        totalCount,
        matchedCount,
        hint:
          matchedCount === 0
            ? t("get.hints.noToolsMatched")
            : t("get.hints.cliFullDetail", { count: matchedCount }),
        ...catalogMeta,
        ...statsMeta,
      });
    }

    return success({
      tools: pageSlice.map((m) =>
        serializeMeta(m, undefined, false, getToolPlatforms(m), isCompact),
      ),
      totalCount,
      matchedCount,
      categories,
      recordSearchTargets,
      catalogOverview,
      adminTaskSearch,
      hint:
        totalPages > 1
          ? t("get.hints.cliList", {
              page: safePage,
              total: totalPages,
              matched: matchedCount,
            })
          : t("get.hints.cliListSingle", { matched: matchedCount }),
      currentPage: safePage,
      effectivePageSize,
      totalPages,
      ...catalogMeta,
      ...statsMeta,
    });
  }
}
