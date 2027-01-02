/**
 * Pre-execution gates: revival circuit-breaker, folder restrictions, tool
 * permission cascade, requiresConfirmation gate.
 */

import "server-only";

import {
  DefaultFolderId,
  hasSomeoneToAsk,
  isReadInPublic,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";

import { parseSkillId } from "../../agent/chat/slugify";
import { THREAD_RENAME_ALIAS } from "../../agent/chat/threads/rename/constants";
import { refuseInFolderRun } from "../../agent/cortex/_shared/folder-run";
import {
  getPreferredName,
  getPreferredToolName,
} from "../../core/core-utils/path";
import type { EndpointMeta } from "../../core/definition/endpoints-meta";
import { Methods } from "../../core/definition/enums";
import type { CountryLanguage } from "../../core/i18n/core/config";
import type { TranslatedKeyType } from "../../core/i18n/core/scoped-translation";
import type { InstallationModuleId } from "../../core/installation-modules/catalog";
import { withProjectFolder } from "../../core/project-scope";
import type {
  ErrorResponseType,
  ResponseType,
} from "../../core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import { TOOL_HELP_ALIAS } from "../../help-tool/constants";
import type { JwtPayloadType } from "../../identity/auth/types";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import {
  httpValidationEvidence,
  withRouteFailureSource,
} from "../../logger/security-event";
import type { EndpointLogger } from "../../logger/types";
import type { AiT } from "../../platforms/ai/i18n";
import { CLI_BYPASS_USER_ID } from "../../platforms/cli/auth/cli-bypass-user";
import { Platform } from "../../platforms/platforms";
import { asksFirst } from "../approval-rules/asks-first";
import { scopedTranslation as approvalRulesTranslation } from "../approval-rules/i18n";
import { toolThatAsks } from "../approval-rules/rules";
import { CallbackMode, EXECUTE_TOOL_ALIAS } from "../constants";
import type {
  RouteExecuteRequestOutput,
  RouteExecuteResponseOutput,
} from "../definition";
import { scopedTranslation as executeToolScopedTranslation } from "../i18n";
import { asksForApproval, needsApproval } from "../needs-approval";
import { calledTool } from "./called-names";
import {
  CLOSEST_NAMES_LIMIT,
  closestNames,
  nameWords,
  UNKNOWN_NAME_LIMIT,
} from "./closest-names";
import { brokenFixedInput } from "./fixed-input";
import { pickedMediaModelRefusal } from "./picked-media-model";
import type { RouteExecuteContext } from "./types";

/** Structurally identical to chat/settings' ToolConfigItem — redeclared here so
 * the execute-tool type graph never pulls a full endpoint-definition module. */
export interface ToolConfigItem {
  toolId: string;
  requiresConfirmation: boolean;
}

export interface ResolvedToolPermissions {
  /** Whitelist: null = all tools allowed; array = only these may execute */
  availableTools: ToolConfigItem[] | null;
  /** Union of skill + favorite + folder hard-blocked tool IDs */
  deniedToolIds: Set<string>;
  /**
   * Which level set the availableTools list: the run itself (ai-run/cron
   * availableTools), the favorite, or the skill. null when unrestricted.
   */
  availableToolsSource?: AvailableToolsSource | null;
}

export type AvailableToolsSource = "run" | "favorite" | "skill";

/** Allowed tool ids are named in the refusal row up to this list size. */
const REFUSAL_ALLOWED_IDS_LIMIT = 20;
/** Most tools one refusal names; the closest names come first. */
const REFUSAL_NAMED_TOOLS_LIMIT = 20;

/**
 * Whether a call of a run nobody watches can wait: its message is saved in a
 * chat the person can open later. A nested call or one of another program has
 * no message of its own.
 */
function canWaitInThread(context: ToolExecutionContext): boolean {
  return (
    context.threadId !== undefined &&
    context.rootFolderId !== DefaultFolderId.INCOGNITO &&
    context.callerToolCallId !== undefined &&
    context.pendingToolMessages?.has(context.callerToolCallId) === true
  );
}

/** Whether this very call has a person who sees it and a message to answer on. */
function personCanAnswer(context: ToolExecutionContext): boolean {
  return hasSomeoneToAsk(context) && context.callerToolCallId !== undefined;
}

/** What the confirmation gate has to know about a call. */
interface ConfirmationCall {
  toolName: string;
  data: { callbackMode?: string | null };
  /** The checked arguments. */
  input: Record<string, WidgetData>;
  user: JwtPayloadType;
  locale: CountryLanguage;
  platform: Platform;
  toolExecutionContext: ToolExecutionContext;
  logger: EndpointLogger;
  /** Set when the call goes to a connected instance. */
  instanceId?: string;
}

/**
 * The names a list may give one call: the tool itself, and for a call on a
 * connected instance also "instanceId__tool".
 */
export function listedNames(
  toolName: string,
  instanceId: string | undefined,
): string[] {
  const names = [toolName, getPreferredName(toolName)];
  return instanceId
    ? [...names, ...names.map((name) => `${instanceId}__${name}`)]
    : names;
}

export class ExecuteToolGuards {
  /**
   * The one place where a refusal the user can lift becomes the approval card.
   *
   * Whoever decides about a change refuses with `needsApproval`: the Cortex
   * store uses it before writing files, so the call can run again once approved.
   * Every other refusal, and one nobody can answer, goes back as it is.
   */
  static async askOrRefuse(params: {
    ctx: RouteExecuteContext;
    input: Record<string, WidgetData>;
    refusal: ErrorResponseType;
    /** The call may also wait in a run nobody watches. */
    waitsUnwatched?: boolean;
  }): Promise<ResponseType<{ status: string; toolName: string }>> {
    const { ctx, input, refusal, waitsUnwatched = false } = params;
    const { toolName, toolExecutionContext, logger } = ctx;
    if (
      ctx.platform !== Platform.AI ||
      toolExecutionContext.isConfirmedReExecution === true ||
      !asksForApproval(refusal) ||
      !(
        hasSomeoneToAsk(toolExecutionContext) ||
        (waitsUnwatched && canWaitInThread(toolExecutionContext))
      )
    ) {
      return refusal;
    }
    // A call that cannot run never reaches the card: the model gets the
    // validation error now and can correct it.
    const { validateBeforeConfirmation } = await import("./confirm-validate");
    const invalid = await validateBeforeConfirmation({ ctx, input });
    return (
      invalid ??
      success(
        ExecuteToolGuards.parkForConfirmation({
          toolName,
          input,
          toolExecutionContext,
          logger,
        }),
      )
    );
  }

  /**
   * Revival circuit-breaker: headless revival streams (resume-stream after a
   * wakeUp task completed) must not create new remote WAIT dispatches — each
   * revival would call execute-tool, create a task, wait, resume-stream again,
   * looping forever. When dispatching to a remote instance inside a revival
   * stream, a WAIT callbackMode is auto-upgraded to WAKE_UP so the remote task
   * completes asynchronously and the result is injected via resume-stream.
   * Only revival streams (isRevival=true) are upgraded, NOT all headless
   * streams. In every other case `data` is returned unchanged.
   */
  static applyRevivalGuard(params: {
    data: RouteExecuteRequestOutput;
    toolName: string;
    instanceId: string | undefined;
    toolExecutionContext: ToolExecutionContext;
    logger: EndpointLogger;
  }): RouteExecuteRequestOutput {
    const { data, toolName, instanceId, toolExecutionContext, logger } = params;

    if (instanceId && toolExecutionContext.isRevival) {
      const callbackMode = data.callbackMode ?? CallbackMode.WAIT;
      if (callbackMode === CallbackMode.WAIT) {
        logger.debug(
          "[RouteExecute] Auto-upgrading remote WAIT to WAKE_UP in revival stream (loop prevention)",
          { toolName, instanceId },
        );
        return { ...data, callbackMode: CallbackMode.WAKE_UP };
      }
    }

    return data;
  }

  /**
   * Folder-type restrictions: returns a fail() response when the active folder
   * forbids the requested remote tool or callback mode, otherwise null (the
   * call is allowed to proceed). Blocks remote tools and async callback modes
   * for incognito/public folders (defense in depth — tools-loader also blocks
   * these).
   */
  static async checkFolderRestrictions(params: {
    data: RouteExecuteRequestOutput;
    toolName: string;
    instanceId: string | undefined;
    toolExecutionContext: ToolExecutionContext;
    locale: CountryLanguage;
    logger: EndpointLogger;
    t: AiT;
  }): Promise<ResponseType<RouteExecuteResponseOutput> | null> {
    const { data, toolName, instanceId, toolExecutionContext, logger, t } =
      params;

    // The project folder is on this computer. Whatever another instance runs
    // would run there without its limits.
    const confined = instanceId
      ? withProjectFolder(toolExecutionContext.projectFolder, () =>
          refuseInFolderRun(params.locale),
        )
      : null;
    if (confined) {
      return withRouteFailureSource(
        confined,
        "endpoint-access",
        "project-folder-remote-call-blocked",
        { toolName },
      );
    }

    const { chatReachesInstances, FOLDER_BLOCKED_CALLBACK_MODES } =
      await import("../../agent/chat/config");

    if (instanceId && !chatReachesInstances(toolExecutionContext)) {
      logger.warn("[RouteExecute] Remote tool blocked for restricted folder", {
        toolName,
        instanceId,
        rootFolderId: toolExecutionContext.rootFolderId,
      });
      return withRouteFailureSource(
        fail({
          message: t("executeTool.post.errors.validation.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        }),
        "endpoint-access",
        "folder-remote-tool-blocked",
        {
          toolName,
          rootFolderId: toolExecutionContext.rootFolderId,
        },
      );
    }

    const effectiveCallbackMode = data.callbackMode ?? CallbackMode.WAIT;
    const folderBlockedModes =
      FOLDER_BLOCKED_CALLBACK_MODES[toolExecutionContext.rootFolderId] ?? [];
    if (folderBlockedModes.includes(effectiveCallbackMode)) {
      logger.warn("[RouteExecute] Blocked callbackMode for restricted folder", {
        toolName,
        callbackMode: effectiveCallbackMode,
        rootFolderId: toolExecutionContext.rootFolderId,
      });
      return withRouteFailureSource(
        fail({
          message: t("executeTool.post.errors.validation.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        }),
        "endpoint-access",
        "folder-callback-mode-blocked",
        {
          toolName,
          callbackMode: effectiveCallbackMode,
          rootFolderId: toolExecutionContext.rootFolderId,
        },
      );
    }

    return null;
  }

  /**
   * Resolve the effective execute-tool permission set for a context — a thin
   * adapter over THE central cascade (resolveAgentContext). Returns the CALLABLE
   * superset (pinned ∪ available) + the denied union. The caller (local.ts)
   * already holds the user + rootFolderId from the stream context.
   */
  static async resolveToolPermissions(params: {
    favoriteId: string | undefined;
    memoryDisabled?: boolean;
    startedInPublic?: boolean;
    skillId: string | undefined;
    availableToolsOverride?: ToolConfigItem[] | null;
    pinnedToolsOverride?: ToolConfigItem[] | null;
    user: JwtPayloadType;
    rootFolderId: DefaultFolderId;
    logger: EndpointLogger;
    applyAiPreferences: boolean;
  }): Promise<ResolvedToolPermissions> {
    const { resolveAgentContext } =
      await import("../../agent/skills/resolve/resolve-context");
    const resolved = await resolveAgentContext({
      favoriteId: params.favoriteId,
      memoryDisabled: params.memoryDisabled,
      startedInPublic: params.startedInPublic,
      skillId: params.skillId,
      availableToolsOverride: params.availableToolsOverride,
      pinnedToolsOverride: params.pinnedToolsOverride,
      user: params.user,
      rootFolderId: params.rootFolderId,
      logger: params.logger,
      applyAiPreferences: params.applyAiPreferences,
    });
    const availableToolsSource: AvailableToolsSource | null =
      resolved.availableTools === null
        ? null
        : params.availableToolsOverride !== null &&
            params.availableToolsOverride !== undefined
          ? "run"
          : resolved.favoriteConfig?.availableTools !== null &&
              resolved.favoriteConfig?.availableTools !== undefined
            ? "favorite"
            : "skill";
    return {
      availableTools: resolved.availableTools,
      deniedToolIds: resolved.deniedToolIds,
      availableToolsSource,
    };
  }

  /** The permission set of the run this context belongs to. */
  static async permissionsIn(
    context: ToolExecutionContext,
    caller: {
      user: JwtPayloadType;
      logger: EndpointLogger;
      applyAiPreferences: boolean;
    },
  ): Promise<ResolvedToolPermissions> {
    const permissions = await ExecuteToolGuards.resolveToolPermissions({
      favoriteId: context.favoriteId,
      memoryDisabled: context.memoryDisabled,
      startedInPublic: context.startedInPublic,
      skillId: context.skillId,
      availableToolsOverride: context.availableToolsOverride,
      pinnedToolsOverride: context.pinnedToolsOverride,
      rootFolderId: context.rootFolderId,
      ...caller,
    });
    const { availableTools } = permissions;
    return availableTools && context.namedPreCalls
      ? {
          ...permissions,
          availableTools: [
            ...availableTools,
            ...context.namedPreCalls.map((toolId) => ({
              toolId,
              requiresConfirmation: false,
            })),
          ],
        }
      : permissions;
  }

  /**
   * Tools to name in a refusal: the ones this user may really call, closest
   * name first, then the default ones. Capped, because a saved list can hold
   * every tool there is (670 names in one tool result).
   */
  static async callableToolNames(params: {
    requested: string;
    permissions: ResolvedToolPermissions;
    rootFolderId: DefaultFolderId;
    user: JwtPayloadType;
    locale: CountryLanguage;
    platform?: Platform;
  }): Promise<{
    names: string[];
    /** The ones among them that fit the request, best first. */
    closest: string[];
  }> {
    const { permissions, user } = params;
    const platform = params.platform ?? Platform.AI;
    const [
      { getEndpoint },
      { permissionsRegistry },
      { getDefaultToolIdsForUser },
      { readInstallationModulePolicy },
      { searchCatalog },
    ] = await Promise.all([
      import("@/generated/endpoints/endpoint"),
      import("../../core/permissions/registry"),
      import("../../agent/chat/constants"),
      import("../../core/installation-modules/store.server"),
      import("../../help-tool/repository/meta-filter"),
    ]);
    const { disabled } = await readInstallationModulePolicy();
    const defaults =
      platform === Platform.AI
        ? getDefaultToolIdsForUser(user).map((toolId) =>
            getPreferredName(toolId),
          )
        : [];
    const listed = permissions.availableTools?.map(({ toolId }) =>
      getPreferredName(toolId),
    );
    const catalog = await ExecuteToolGuards.catalogTools(
      user,
      platform,
      disabled,
    );
    const known =
      listed ?? catalog.map(({ toolName }) => getPreferredName(toolName));
    // What a tool does finds it under another name: no name says "list" and
    // "files" together, the texts of two tools do (prod 2027-01-01 VCl3oMio).
    const fitting = new Set([
      ...searchCatalog(
        catalog,
        nameWords(params.requested).join(" ") || params.requested,
        ({ toolName }) => toolName,
      )
        .map(({ toolName }) => getPreferredName(toolName))
        .filter((name) => !listed || listed.includes(name))
        .slice(0, CLOSEST_NAMES_LIMIT),
      ...closestNames(params.requested, known),
    ]);
    const ordered = new Set([
      ...fitting,
      ...(listed ? defaults.filter((name) => listed.includes(name)) : defaults),
      ...(listed ?? []),
    ]);
    const names: string[] = [];
    for (const name of ordered) {
      const endpoint = await getEndpoint(name);
      if (
        !endpoint ||
        ExecuteToolGuards.checkToolPermission(name, permissions) !== null ||
        !permissionsRegistry.validateEndpointAccess(endpoint, user, platform, {
          disabledModules: disabled,
        }).allowed
      ) {
        continue;
      }
      if (names.length === REFUSAL_NAMED_TOOLS_LIMIT) {
        names.push("…");
        break;
      }
      names.push(name);
    }
    return { names, closest: names.filter((name) => fitting.has(name)) };
  }

  /**
   * Enumerate eligible catalog entries without loading the tools. In English:
   * tool names are English, and so are the names models invent.
   */
  private static async catalogTools(
    user: JwtPayloadType,
    platform: Platform,
    disabled: ReadonlySet<InstallationModuleId>,
  ): Promise<EndpointMeta[]> {
    const [
      { loadEndpointsMeta },
      { filterMetaForUser },
      { permissionsRegistry },
    ] = await Promise.all([
      import("../../help-tool/repository/meta-loader"),
      import("../../help-tool/repository/meta-filter"),
      import("../../core/permissions/registry"),
    ]);
    const { endpointsMeta } = await loadEndpointsMeta("en");
    const accessible = filterMetaForUser(
      permissionsRegistry.filterByInstallationModules(endpointsMeta, disabled),
      platform,
      user,
    );
    // When names are equally close, show read operations before mutations.
    return platform === Platform.AI
      ? accessible
      : accessible.toSorted(
          (left, right) =>
            Number(right.method === "GET") - Number(left.method === "GET"),
        );
  }

  /**
   * The answer to a tool name that does not exist. It names the tools this
   * call can use: a model that guessed `bash` read "was not found", then tried
   * eight more shell names, with run_code on its list (prod n3PyH9A2, VCl3oMio).
   */
  static async unknownToolMessage(params: {
    toolName: string;
    permissions: ResolvedToolPermissions;
    rootFolderId: DefaultFolderId;
    user: JwtPayloadType;
    locale: CountryLanguage;
    platform?: Platform;
  }): Promise<{
    message: TranslatedKeyType;
    /** Callable tools that fit the guess, for the log. */
    closestTools: string[];
  }> {
    const { names, closest } = await ExecuteToolGuards.callableToolNames({
      ...params,
      requested: params.toolName,
    });
    const { t } = executeToolScopedTranslation.scopedT(params.locale);
    const toolName = params.toolName.trim().slice(0, UNKNOWN_NAME_LIMIT);
    const others = names.filter((name) => name !== EXECUTE_TOOL_ALIAS);
    const closestTools = closest.filter((name) => name !== EXECUTE_TOOL_ALIAS);
    const canDiscover =
      ExecuteToolGuards.checkToolPermission(
        TOOL_HELP_ALIAS,
        params.permissions,
      ) === null;
    if (!canDiscover) {
      return {
        closestTools,
        message:
          others.length > 0
            ? t("errors.toolCatalogMissWithAvailableTools", {
                toolName,
                tools: others.join(", "),
              })
            : t("errors.toolCatalogMissWithoutDiscovery", { toolName }),
      };
    }
    return {
      closestTools,
      message:
        others.length > 0
          ? t("errors.toolCatalogMissWithTools", {
              toolName,
              tools: others.join(", "),
              toolHelp: TOOL_HELP_ALIAS,
            })
          : t("errors.toolCatalogMiss", {
              toolName,
              toolHelp: TOOL_HELP_ALIAS,
            }),
    };
  }

  /**
   * Whether the model behind this context may call `toolName`: the same
   * cascade the execute-tool preflight applies. Error texts and hints check
   * it before naming a tool, so they never send the model to a tool the run
   * cannot call (prod 4lqjeENzXa8CyxNb: cortex-read said "list it with
   * cortex-list" to a cron whose list leaves cortex-list out). The tool's
   * own roles count too: the route refuses them after the cascade allowed
   * the call (prod 2026-12-19 sBcS8kYM: guests were sent to run_code, a
   * customer tool, and got 403).
   */
  static async isToolCallable(params: {
    toolName: string;
    toolExecutionContext: ToolExecutionContext;
    user: JwtPayloadType;
    logger: EndpointLogger;
  }): Promise<boolean> {
    const [
      { getEndpoint },
      { permissionsRegistry },
      { readInstallationModulePolicy },
    ] = await Promise.all([
      import("@/generated/endpoints/endpoint"),
      import("../../core/permissions/registry"),
      import("../../core/installation-modules/store.server"),
    ]);
    const [endpoint, { disabled }] = await Promise.all([
      getEndpoint(params.toolName),
      readInstallationModulePolicy(),
    ]);
    if (
      endpoint &&
      !permissionsRegistry.validateEndpointAccess(
        endpoint,
        params.user,
        Platform.AI,
        {
          disabledModules: disabled,
        },
      ).allowed
    ) {
      return false;
    }
    const permissions = await ExecuteToolGuards.permissionsIn(
      params.toolExecutionContext,
      { user: params.user, logger: params.logger, applyAiPreferences: true },
    );
    return (
      ExecuteToolGuards.checkToolPermission(params.toolName, permissions) ===
      null
    );
  }

  /**
   * Check whether a specific toolName may be CALLED. `availableTools` is the
   * truth: the resolved callable set for this context. `availableTools === null`
   * means ALL tools for the caller's role are callable (no skill/favorite
   * restriction). When non-null, the tool must be in it. `deniedToolIds` always
   * subtracts. The endpoint's own `allowedRoles` filters on top separately (the
   * route layer). Returns null if permitted, else an error reason.
   */
  static checkToolPermission(
    toolName: string,
    permissions: ResolvedToolPermissions,
    instanceId?: string,
  ): "denied" | "not_in_whitelist" | null {
    const names = listedNames(toolName, instanceId);
    const called = calledTool(toolName);
    if (called && !names.includes(called)) {
      names.push(called);
    }

    if (names.some((name) => permissions.deniedToolIds.has(name))) {
      return "denied";
    }

    if (permissions.availableTools !== null) {
      const allowed = permissions.availableTools.some(
        (t) =>
          names.includes(t.toolId) ||
          names.includes(getPreferredName(t.toolId)),
      );
      if (!allowed) {
        return "not_in_whitelist";
      }
    }

    return null;
  }

  /**
   * requiresConfirmation gate — applies to the TARGET tool uniformly, wherever
   * it runs (local execute AND remote dispatch). When the target requires
   * confirmation (endpoint definition or the favorite/skill/request confirmation
   * cascade) and this call is not already confirmed, the tool must NOT run:
   * the pending tool message is flipped to waitingForConfirmation and the stream
   * aborts at finish-step (TOOL_CONFIRMATION); phase-2 re-executes confirmed.
   *
   * Skipped for plain headless callers (MCP/CLI/cron — no confirmation UI;
   * the mechanism is stream-only), but NOT for ws-provider receiver loops
   * (relayReceiver): those mirror a live session whose originator has the UI.
   * A tool the administrator put on the "always ask first" list is not skipped:
   * its call waits in the saved chat of the run, or is refused without one.
   * A tool whose definition asks first (AI_ASKS_FIRST) never waits unseen: it
   * is refused, unless a person named it for this run beforehand.
   *
   * Returns the waiting placeholder or the refusal when the gate fires, null to
   * proceed.
   */
  static async applyConfirmationGate(
    params: ConfirmationCall & {
      /** False: the card keeps the words the model wrote. */
      showsCheckedInput: boolean;
    },
  ): Promise<ResponseType<{ status: string; toolName: string }> | null> {
    const { toolName, input, toolExecutionContext, logger, locale } = params;
    if (!(await ExecuteToolGuards.isConfirmationRequired(params))) {
      return null;
    }
    if (
      !personCanAnswer(toolExecutionContext) &&
      (await ExecuteToolGuards.definitionAsks(params))
    ) {
      const { t } = approvalRulesTranslation.scopedT(locale);
      return needsApproval(
        t("refusedUnwatched", { tool: getPreferredName(toolName) }),
        "tool-asks-first-unwatched",
      );
    }
    if (
      !hasSomeoneToAsk(toolExecutionContext) &&
      !canWaitInThread(toolExecutionContext)
    ) {
      const { t } = approvalRulesTranslation.scopedT(locale);
      return needsApproval(
        t("refused", { tool: getPreferredName(toolName) }),
        "tool-always-asks-first",
      );
    }
    return success(
      ExecuteToolGuards.parkForConfirmation({
        toolName,
        input: params.showsCheckedInput ? input : undefined,
        toolExecutionContext,
        logger,
      }),
    );
  }

  /**
   * The refusal of a tool this person may not use here, decided as the route
   * handler decides it, or null.
   */
  private static async accessDenial({
    toolName,
    user,
    platform,
    locale,
  }: ConfirmationCall): Promise<ErrorResponseType | null> {
    const { isRouteExcludedFromBuild } =
      await import("@/generated/routes/handlers");
    if (isRouteExcludedFromBuild(toolName)) {
      return null;
    }
    const [
      { getEndpoint },
      { permissionsRegistry },
      { endpointAccessDenialCode, resolveEndpointAccessDenial },
    ] = await Promise.all([
      import("@/generated/endpoints/endpoint"),
      import("../../core/permissions/registry"),
      import("../../core/permissions/denial-message"),
    ]);
    const target = await getEndpoint(toolName);
    if (!target) {
      return null;
    }
    const access = permissionsRegistry.validateEndpointAccess(
      target,
      user,
      platform,
    );
    return access.allowed
      ? null
      : withRouteFailureSource(
          resolveEndpointAccessDenial(access.denial, locale),
          "endpoint-access",
          endpointAccessDenialCode(access.denial),
        );
  }

  /**
   * Whether the tool itself wants a person's yes before an AI runs it, and
   * nobody gave it for this run beforehand.
   */
  private static async definitionAsks({
    toolName,
    platform,
    toolExecutionContext,
    instanceId,
  }: ConfirmationCall): Promise<boolean> {
    if (platform !== Platform.AI) {
      return false;
    }
    const { isRouteExcludedFromBuild } =
      await import("@/generated/routes/handlers");
    if (isRouteExcludedFromBuild(toolName)) {
      return false;
    }
    const { getEndpoint } = await import("@/generated/endpoints/endpoint");
    const target = await getEndpoint(toolName);
    return (
      target !== null &&
      asksFirst(target) &&
      (personCanAnswer(toolExecutionContext) ||
        !ExecuteToolGuards.namedForRun(
          toolName,
          instanceId,
          toolExecutionContext,
        ))
    );
  }

  /** Whether a person named this tool for the run beforehand. */
  private static namedForRun(
    toolName: string,
    instanceId: string | undefined,
    toolExecutionContext: ToolExecutionContext,
  ): boolean {
    return listedNames(toolName, instanceId).some(
      (name) => toolExecutionContext.allowedUnwatched?.includes(name) === true,
    );
  }

  /**
   * What the connected instance is told: a person agreed to this call. It
   * cannot see the naming of a run, and would refuse a tool that asks first.
   */
  static async confirmedForPeer(
    toolName: string,
    instanceId: string,
    toolExecutionContext: ToolExecutionContext,
  ): Promise<boolean> {
    if (toolExecutionContext.isConfirmedReExecution === true) {
      return true;
    }
    if (
      !ExecuteToolGuards.namedForRun(toolName, instanceId, toolExecutionContext)
    ) {
      return false;
    }
    const { getEndpoint } = await import("@/generated/endpoints/endpoint");
    const target = await getEndpoint(toolName);
    return target !== null && asksFirst(target);
  }

  /**
   * Whether the administrator wants a person to agree first. Counts for calls
   * of an AI, not for what a person starts in a form, a terminal or a schedule.
   */
  private static async administratorAsks({
    toolName,
    input,
    user,
    platform,
    logger,
  }: ConfirmationCall): Promise<boolean> {
    if (platform !== Platform.AI && platform !== Platform.MCP) {
      return false;
    }
    const { readApprovalRules } =
      await import("../approval-rules/store.server");
    const rules = await readApprovalRules();
    if (!rules) {
      // A local MCP server works without a database, and so without rules.
      const asks = user.id !== CLI_BYPASS_USER_ID;
      logger.warn("[RouteExecute] Approval rules unknown", { toolName, asks });
      return asks;
    }
    if (rules.size === 0) {
      return false;
    }
    const { isRouteExcludedFromBuild } =
      await import("@/generated/routes/handlers");
    const { getEndpoint } = await import("@/generated/endpoints/endpoint");
    const target = isRouteExcludedFromBuild(toolName)
      ? null
      : await getEndpoint(toolName);
    const tool = toolThatAsks(rules, {
      toolName,
      input,
      roles: user.roles,
      readsOnly: target?.method === Methods.GET,
    });
    if (tool !== null) {
      logger.debug("[RouteExecute] Administrator wants an approval", {
        toolName,
        tool,
      });
    }
    return tool !== null;
  }

  /**
   * Make this call wait for the user: the tool result handler builds the final
   * tool call from the pending entry, so the entry has to say it waits. The
   * stream stops at the end of this step, before the model answers.
   *
   * The entry also takes the arguments that were checked. A tool the model
   * calls by name keeps its own words there, like the bare name of a picture:
   * the person confirmed, and only then the call failed on it.
   */
  static parkForConfirmation(params: {
    toolName: string;
    input?: Record<string, WidgetData>;
    toolExecutionContext: ToolExecutionContext;
    logger: EndpointLogger;
  }): { status: string; toolName: string } {
    const { toolName, input, toolExecutionContext, logger } = params;
    logger.debug("[RouteExecute] Parking tool call for confirmation", {
      toolName,
    });
    const callerToolCallId = toolExecutionContext.callerToolCallId;
    if (callerToolCallId && toolExecutionContext.pendingToolMessages) {
      const pending =
        toolExecutionContext.pendingToolMessages.get(callerToolCallId);
      if (pending?.toolCallData) {
        const call = pending.toolCallData.toolCall;
        pending.toolCallData.toolCall = {
          ...call,
          ...(input &&
            call &&
            call.toolName !== EXECUTE_TOOL_ALIAS &&
            JSON.stringify(input) !== JSON.stringify(call.args) && {
              args: input,
              rawArgs: call.rawArgs ?? call.args,
            }),
          requiresConfirmation: true,
          waitingForConfirmation: true,
          isConfirmed: false,
        };
      }
    }
    toolExecutionContext.stepHasToolsAwaitingConfirmation = true;
    return { status: "waiting_for_confirmation", toolName };
  }

  /**
   * Whether the requiresConfirmation gate fires for this call (no side
   * effects). See applyConfirmationGate.
   */
  static async isConfirmationRequired(
    params: ConfirmationCall,
  ): Promise<boolean> {
    const { toolName, data, toolExecutionContext, logger } = params;
    if (toolExecutionContext.isConfirmedReExecution === true) {
      return false;
    }
    if (await ExecuteToolGuards.definitionAsks(params)) {
      return true;
    }
    if (data.callbackMode === "approve") {
      return false;
    }
    if (await ExecuteToolGuards.administratorAsks(params)) {
      return true;
    }
    if (!hasSomeoneToAsk(toolExecutionContext)) {
      return false;
    }
    // A route left out of this server build (bundle-ignored, e.g. builder /
    // check) has no loadable definition here either: getEndpoint would throw
    // "Cannot find package". Nothing to confirm; the executor answers it.
    const { isRouteExcludedFromBuild } =
      await import("@/generated/routes/handlers");
    if (isRouteExcludedFromBuild(toolName)) {
      return false;
    }
    const { getEndpoint } = await import("@/generated/endpoints/endpoint");
    const targetEndpoint = await getEndpoint(toolName);
    const contextRequiresConfirmation =
      toolExecutionContext.confirmationOverrides?.some(
        (o) =>
          o.requiresConfirmation &&
          (o.toolId === toolName ||
            (targetEndpoint
              ? o.toolId === getPreferredName(toolName) ||
                getPreferredName(o.toolId) === getPreferredName(toolName)
              : false)),
      ) ?? false;
    logger.debug("[RouteExecute] Confirmation gate evaluated", {
      toolName,
      headless: toolExecutionContext.headless,
      relayReceiver: toolExecutionContext.relayReceiver,
      overrideCount: toolExecutionContext.confirmationOverrides?.length ?? 0,
      overrideToolIds:
        toolExecutionContext.confirmationOverrides
          ?.filter((o) => o.requiresConfirmation)
          .map((o) => o.toolId)
          .join(",") ?? "",
      endpointRequiresConfirmation:
        targetEndpoint?.requiresConfirmation === true,
      contextRequiresConfirmation,
    });
    return (
      targetEndpoint?.requiresConfirmation === true ||
      contextRequiresConfirmation
    );
  }

  /**
   * The whole pre-execution gate for a local call, in one entry point: the
   * permission cascade followed by the requiresConfirmation gate.
   *
   * Both gates need an agent context to mean anything — the cascade reads
   * favoriteId/skillId, and the confirmation gate returns early for a plain
   * headless caller because confirmation is a stream-only mechanism. Bundling
   * them here keeps ./local.ts down to one call, so a deployment with neither
   * favorites/skills nor a confirmation UI declines this module rather than
   * editing two inline blocks out of the execution path.
   *
   * Returns a response to short-circuit with, or null to proceed to execution.
   * Ordering is load-bearing and unchanged: permissions first (a denied tool
   * must never reach the confirmation UI), confirmation second.
   */
  static async preflight(params: {
    ctx: RouteExecuteContext;
    callbackMode: string | null | undefined;
    instanceId: string | undefined;
    /** The target's input: validated before a call is parked for approval. */
    input: Record<string, WidgetData>;
  }): Promise<ResponseType<WidgetData> | null> {
    const { ctx, callbackMode, instanceId, input } = params;
    const { toolName, user, logger, t, toolExecutionContext } = ctx;

    // Resolve the callable tool set (pinned ∪ available) + denied via THE central
    // cascade (favorite → skill → NO_SKILL/role defaults). Uses the toolExecutionContext's
    // favoriteId/skillId set by the AI loop that called us; folder blocks fold in.
    const permissions = await ExecuteToolGuards.permissionsIn(
      toolExecutionContext,
      { user, logger, applyAiPreferences: ctx.platform === Platform.AI },
    );

    const permissionBlock = ExecuteToolGuards.checkToolPermission(
      toolName,
      permissions,
      instanceId,
    );
    if (permissionBlock !== null) {
      // Usually the model asking for a tool it is not allowed, but this is
      // also how a platform-instructed call blocked by a whitelist shows up
      // (the rename-thread bug) - keep it visible at warn.
      const [
        { FOLDER_DENIED_TOOL_IDS, folderHasCortex },
        { cortexToolNames },
        { toolsClosedInPublicChat },
      ] = await Promise.all([
        import("../../agent/chat/config"),
        import("../../agent/cortex/_shared/tool-names"),
        import("../../agent/chat/public-tools"),
      ]);
      const canonicalToolName = calledTool(toolName) ?? toolName;
      const closedInPublic =
        isReadInPublic(toolExecutionContext) &&
        toolsClosedInPublicChat().has(canonicalToolName);
      const { getEndpoint } = await import("@/generated/endpoints/endpoint");
      const target = await getEndpoint(canonicalToolName).catch(
        () => undefined,
      );
      // A model on its own initiative asking for a tool the user's favorite,
      // skill or folder explicitly denies got the tool-denied result naming
      // the way out (prod zD8GL2JoW785_Wk1: cortex-write denied by the
      // user's settings). That is the setting working, counted. Platform
      // instructed tools (rename-thread), whitelist misses and non-AI
      // callers stay warnings.
      const modelAskedDeniedTool =
        ctx.platform === Platform.AI &&
        permissionBlock === "denied" &&
        canonicalToolName !== THREAD_RENAME_ALIAS;
      const logMessage = modelAskedDeniedTool
        ? OperationalOutcome.MODEL_DENIED_TOOL_REFUSED
        : "[RouteExecute] execute-tool denied by permission cascade";
      const permissionEvidence = {
        targetAlias: target ? getPreferredToolName(target) : "[unrecognized]",
        targetLookupFailed: target === undefined,
        callerPlatform: ctx.platform,
        folderDeniesTarget:
          closedInPublic ||
          (
            FOLDER_DENIED_TOOL_IDS[toolExecutionContext.rootFolderId] ?? []
          ).some((id) => getPreferredName(id) === canonicalToolName) ||
          (!folderHasCortex(toolExecutionContext.rootFolderId) &&
            (await cortexToolNames()).has(canonicalToolName)),
        reason: permissionBlock,
        whitelistSize: permissions.availableTools?.length ?? null,
        whitelistSource: permissions.availableToolsSource ?? null,
      };
      const logContext = {
        ...permissionEvidence,
        occurrenceEvidence: permissionEvidence,
        targetRequiredRoles: target?.allowedRoles ?? null,
        callerRoles: user.roles,
        ...httpValidationEvidence(logger),
        toolName,
        canonicalToolName,
        headless: toolExecutionContext.headless === true,
        rootFolderId: toolExecutionContext.rootFolderId,
        isPublic: user.isPublic,
        hasFavorite: Boolean(toolExecutionContext.favoriteId),
        hasSkill: Boolean(toolExecutionContext.skillId),
        // Which skill's whitelist missed: tells a prompt fragment naming a
        // tool the skill leaves out from a model guessing one (prod
        // 2026-12-18 RmQEpIvCykGcXWwQ: fetch-url asked 12 times in a minute).
        skillId: toolExecutionContext.skillId ?? null,
        deniedToolCount: permissions.deniedToolIds.size,
        closedInPublic,
        // Who set the list (run-level availableTools from ai-run/cron, the
        // favorite, or the skill) and, when short, what it holds: a cron
        // whose list leaves out a tool its prompt names is then readable
        // from the row alone (prod 4lqjeENzXa8CyxNb: thea cron, 8 tools).
        allowedToolIds:
          permissions.availableTools &&
          permissions.availableTools.length <= REFUSAL_ALLOWED_IDS_LIMIT
            ? permissions.availableTools.map((tool) =>
                getPreferredName(tool.toolId),
              )
            : null,
      };
      if (modelAskedDeniedTool) {
        logger.info(logMessage, logContext);
      } else {
        logger.warn(logMessage, logContext);
      }
      // The message is the model's tool result: a bare "Forbidden" gave it
      // nothing to correct, so incognito turns kept wrapping rename-thread in
      // execute-tool (2026-11-14 23:41). Name the tool and the way out.
      // A whitelist miss names the skill whose list missed. The refusal stays
      // in the thread history, and "not available in this thread" made a
      // later turn under a different skill refuse the same tool without
      // calling it (T-146: coder refused contact-form, the user switched to
      // researcher, the model repeated the refusal).
      // A run-level list (ai-run/cron) names the run instead: switching
      // skills does not change it.
      const whitelistMiss = permissionBlock === "not_in_whitelist";
      const refusedSkill =
        whitelistMiss &&
        permissions.availableToolsSource !== "run" &&
        toolExecutionContext.skillId
          ? parseSkillId(toolExecutionContext.skillId).skillId
          : null;
      // A name no tool has is a guess, not a switched-off tool: "turn it on"
      // would send the user looking for something that does not exist.
      const unknownTool =
        whitelistMiss && target === null && !toolName.includes("__");
      const denialCode = unknownTool
        ? "tool-route-not-in-local-catalog"
        : permissionBlock === "denied"
          ? "tool-permission-denied"
          : permissions.availableToolsSource === "run"
            ? "tool-not-in-run-whitelist"
            : "tool-not-in-whitelist";
      // "The tools in your tool list" did not say which: a chat that ran under
      // a skill with ai-run was switched to a coding skill without it, and the
      // model repeated its own earlier calls (prod 2026-12-27 dsGwBI21).
      const tools =
        whitelistMiss && !unknownTool
          ? (
              await ExecuteToolGuards.callableToolNames({
                requested: toolName,
                permissions,
                rootFolderId: toolExecutionContext.rootFolderId,
                user,
                locale: ctx.locale,
              })
            ).names.join(", ")
          : "";
      const unknown = unknownTool
        ? await ExecuteToolGuards.unknownToolMessage({
            toolName,
            permissions,
            platform: ctx.platform,
            rootFolderId: toolExecutionContext.rootFolderId,
            user,
            locale: ctx.locale,
          })
        : null;
      return withRouteFailureSource(
        fail({
          message: unknown
            ? unknown.message
            : tools && permissions.availableToolsSource === "run"
              ? t("executeTool.post.errors.toolNotInRun.title", {
                  toolName,
                  tools,
                })
              : tools && refusedSkill
                ? t(
                    // Name the list that decided, or the user edits the skill
                    // while their own saved copy keeps refusing.
                    permissions.availableToolsSource === "favorite"
                      ? "executeTool.post.errors.toolNotInSlot.title"
                      : "executeTool.post.errors.toolNotInSkill.title",
                    { toolName, skill: refusedSkill, tools },
                  )
                : t(
                    closedInPublic
                      ? "executeTool.post.errors.toolPrivateChatOnly.title"
                      : "executeTool.post.errors.toolDeniedHere.title",
                    { toolName },
                  ),
          errorType: unknownTool
            ? ErrorResponseTypes.INVALID_REQUEST_ERROR
            : ErrorResponseTypes.FORBIDDEN,
        }),
        "endpoint-access",
        denialCode,
        {
          ...(unknown && { closestTools: unknown.closestTools }),
          canonicalToolName,
          reason: permissionBlock,
          rootFolderId: toolExecutionContext.rootFolderId,
          folderDeniesTarget: logContext.folderDeniesTarget,
          isPublic: user.isPublic,
          headless: toolExecutionContext.headless === true,
          hasFavorite: Boolean(toolExecutionContext.favoriteId),
          hasSkill: Boolean(toolExecutionContext.skillId),
          skillId: toolExecutionContext.skillId ?? null,
          whitelistSource: permissions.availableToolsSource ?? null,
          whitelistSize: permissions.availableTools?.length ?? null,
        },
      );
    }

    // A run may hold a tool to one record (ai-run `fixedInput`).
    const names = listedNames(toolName, instanceId);
    const fixed = toolExecutionContext.availableToolsOverride?.find(
      ({ toolId }) => names.includes(getPreferredName(toolId)),
    )?.fixedInput;
    const broken = fixed ? brokenFixedInput(fixed, input) : [];
    if (broken.length > 0) {
      return withRouteFailureSource(
        fail({
          message: t("executeTool.post.errors.inputFixedForRun.title", {
            toolName,
            values: broken.join(", "),
          }),
          errorType: ErrorResponseTypes.FORBIDDEN,
        }),
        "endpoint-access",
        "input-fixed-for-run",
      );
    }

    // A call that waits for a connected instance is held to the run's tools
    // and values only; that instance owns its files and their rules.
    if (instanceId && (!callbackMode || callbackMode === CallbackMode.WAIT)) {
      return null;
    }

    // Enforce skill tool guardrails + protected Cortex file/folder gates for AI calls.
    // Runs after tool permission cascade and before the normal confirmation gate.
    if (ctx.platform === Platform.AI) {
      const { evaluateToolGuardrails } = await import("./skill-guardrails");
      const guardrailResult = await evaluateToolGuardrails({
        toolName,
        input,
        user,
        locale: ctx.locale,
        toolExecutionContext,
        logger,
        t,
      });
      if (guardrailResult.kind === "block") {
        return await ExecuteToolGuards.askOrRefuse({
          ctx,
          input,
          refusal: guardrailResult.response,
        });
      }
      const otherModel = await pickedMediaModelRefusal({
        toolName,
        input,
        toolExecutionContext,
        user,
        logger,
        t,
      });
      if (otherModel) {
        return await ExecuteToolGuards.askOrRefuse({
          ctx,
          input,
          refusal: otherModel,
        });
      }
    }

    // Enforce requiresConfirmation for the TARGET tool — shared gate with the
    // remote dispatch path: the endpoint definition AND the per-context
    // confirmation cascade both apply uniformly wherever the tool would run.
    if (!instanceId) {
      const gateParams = {
        toolName,
        data: { callbackMode },
        input,
        user,
        locale: ctx.locale,
        platform: ctx.platform,
        toolExecutionContext,
        logger,
      };
      // A call that cannot run never reaches the confirmation dialog: the
      // model gets the refusal now (approving it could only fail).
      const asks = await ExecuteToolGuards.isConfirmationRequired(gateParams);
      if (asks || callbackMode === CallbackMode.APPROVE) {
        const denied = await ExecuteToolGuards.accessDenial(gateParams);
        if (denied) {
          return denied;
        }
      }
      if (asks) {
        const { validateBeforeConfirmation } =
          await import("./confirm-validate");
        const invalid = await validateBeforeConfirmation({ ctx, input });
        if (invalid) {
          logger.debug(
            "[RouteExecute] Gated call failed validation - not parked for confirmation",
            { toolName },
          );
          return invalid;
        }
      }
      const gate = await ExecuteToolGuards.applyConfirmationGate({
        ...gateParams,
        showsCheckedInput: true,
      });
      if (gate) {
        return gate;
      }
    }

    return null;
  }

  private static normalizeItems(
    items:
      | Array<{ toolId: string; requiresConfirmation?: boolean | null }>
      | null
      | undefined,
  ): ToolConfigItem[] | null {
    if (!items) {
      return null;
    }
    return items.map((item) => ({
      toolId: item.toolId,
      requiresConfirmation: item.requiresConfirmation ?? false,
    }));
  }
}
