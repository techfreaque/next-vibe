import { getFullPath, getPreferredName } from "next-vibe/core/core-utils/path";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { toolsNamedInPrompt } from "next-vibe/platforms/ai/prompt-named-tools";
import type { CoreTool } from "next-vibe/platforms/ai/tools-loader";
import { loadTools } from "next-vibe/platforms/ai/tools-loader";

import { SUPPORT_TICKETS_ALIAS } from "@/contact/tickets/constants";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import { EXECUTE_TOOL_ALIAS } from "../../../../execute-tool/constants";
import { getDefaultToolIdsForFolder } from "../../../chat/constants";
import type { ToolCall } from "../../../chat/db";
import { chatMediaNames } from "../../../chat/storage/chat-media-names";
import { THREAD_MESSAGES_ALIAS } from "../../../chat/threads/[threadId]/messages/constants";
import { THREAD_RENAME_ALIAS } from "../../../chat/threads/rename/constants";
import { readThreadForRenamePrompt } from "../../../chat/threads/rename/prompt-access";
import { CORTEX_SAVE_MEDIA_ALIAS } from "../../../cortex/constants";
import {
  CORTEX_EDIT_ALIAS,
  CORTEX_READ_ALIAS,
  CORTEX_SEARCH_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "../../../cortex/constants";
import { DESCRIBE_IMAGE_ALIAS } from "../../../describe-image/constants";
import { FETCH_URL_ALIAS } from "../../../fetch-url-content/constants";
import { IMAGE_CONCAT_ALIAS } from "../../../image-concat/constants";
import { IMAGE_CROP_ALIAS } from "../../../image-crop/constants";
import { IMAGE_GEN_ALIAS } from "../../../image-generation/constants";
import { MEDIA_HISTORY_ALIAS } from "../../../media-studio/history/constants";
import { MODEL_LIST_ALIAS } from "../../../models/list/constants";
import { ApiProvider } from "../../../models/models";
import { RUN_CODE_ALIAS } from "../../../run-code/constants";
import { FAVORITES_LIST_ALIAS } from "../../../skills/favorites/constants";
import { WEB_SEARCH_ALIAS } from "../../../web-search/constants";
import { ChatModelId, type ChatModelOption } from "../../models";

/**
 * Tool config item from the API request
 */
interface ToolConfigItem {
  toolId: string;
  requiresConfirmation?: boolean;
}

/** Everyday tools the prompt names, for a route that needs flat schemas. */
const FLAT_SCHEMA_NAMED_TOOLS: readonly string[] = [
  DESCRIBE_IMAGE_ALIAS,
  FAVORITES_LIST_ALIAS,
  FETCH_URL_ALIAS,
  IMAGE_CONCAT_ALIAS,
  IMAGE_CROP_ALIAS,
  IMAGE_GEN_ALIAS,
  MODEL_LIST_ALIAS,
  SUPPORT_TICKETS_ALIAS,
];

function resolveToolIdToPreferredName(toolId: string): string {
  return getPreferredName(toolId);
}

export class ToolsSetupHandler {
  /**
   * Set up tools for AI streaming.
   *
   * @param pinnedTools - Tools loaded into AI SDK context (visible to model). null = load all.
   * @param availableTools - Permission layer: tools the model is allowed to execute.
   *                      null = all tools allowed. When model calls a tool not in pinnedTools
   *                      but in availableTools, it's executed via fallback in tool-error-handler.
   */
  static async setupStreamingTools(params: {
    modelConfig: ChatModelOption;
    pinnedTools: ToolConfigItem[] | null | undefined;
    availableTools: ToolConfigItem[] | null | undefined;
    deniedToolIds?: ReadonlySet<string>;
    /**
     * Raw client-provided availableTools before cascade override.
     * requiresConfirmation values here always take precedence over the cascade,
     * so confirmation settings survive even when the cascade overrides availableTools.
     */
    confirmationOverrides: ToolConfigItem[] | null | undefined;
    /** Root folder ID - used to select folder-appropriate default tools in agent mode */
    rootFolderId: string;
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    systemPrompt: string;
    /** The part of the prompt that changes per turn; it names tools too. */
    trailingPrompt?: string;
    toolConfirmationResults: Array<{
      messageId: string;
      sequenceId: string;
      toolCall: ToolCall;
    }>;
    toolExecutionContext: ToolExecutionContext;
  }): Promise<{
    tools: Record<string, CoreTool> | undefined;
    toolsConfig: Map<
      string,
      { requiresConfirmation?: boolean; credits: number; label: string }
    >;
    /** Set of tool names (preferred) the model is allowed to execute. null = all allowed. */
    activeToolNames: Set<string> | null;
    systemPrompt: string;
  }> {
    const modelConfig = params.modelConfig;

    if (!modelConfig?.supportsTools) {
      return {
        tools: undefined,
        toolsConfig: new Map(),
        activeToolNames: null,
        systemPrompt: params.systemPrompt,
      };
    }

    // Build confirmed tools set for quick lookup (uses preferred names)
    const confirmedToolNames = new Set(
      params.toolConfirmationResults.map((r) => r.toolCall.toolName),
    );

    // Build client confirmation config from visible + active tools
    // Keyed by preferred tool name for consistent lookup.
    // confirmationOverrides (raw client availableTools pre-cascade) takes final precedence
    // so client-specified requiresConfirmation survives cascade overrides.
    const clientConfirmationConfig = new Map<string, boolean | undefined>();
    // A confirmed tool never re-prompts; otherwise its config value stands.
    const applyConfig = (toolConfig: ToolConfigItem): void => {
      const preferredName = resolveToolIdToPreferredName(toolConfig.toolId);
      clientConfirmationConfig.set(
        preferredName,
        confirmedToolNames.has(preferredName)
          ? false
          : toolConfig.requiresConfirmation,
      );
    };
    for (const toolConfig of params.pinnedTools ?? []) {
      applyConfig(toolConfig);
    }
    for (const toolConfig of params.availableTools ?? []) {
      applyConfig(toolConfig);
    }
    // Apply confirmation overrides last - always wins over cascade.
    for (const toolConfig of params.confirmationOverrides ?? []) {
      applyConfig(toolConfig);
    }

    // Also build a full-path keyed version for loadTools (which checks both preferred + internal names)
    const toolConfirmationConfig = new Map<string, boolean>();
    for (const [preferredName, value] of clientConfirmationConfig) {
      toolConfirmationConfig.set(preferredName, value ?? false);
      // Also add the full path key so loadTools can find it by internal name
      const fullPath = getFullPath(preferredName);
      if (fullPath && fullPath !== preferredName) {
        toolConfirmationConfig.set(fullPath, value ?? false);
      }
    }

    // Load only VISIBLE tools into the AI SDK to keep context compact.
    // AI can discover other tools via tool-help and execute them via fallback.
    const isAgentMode = !params.pinnedTools;

    // Build visible tool IDs from client request, or use defaults in agent mode.
    // Always inject await-task so AI can pause on background tasks regardless
    // of the user's saved tool list (it may predate the tool being added to defaults).
    const visibleToolIds = params.pinnedTools
      ? [
          ...new Set(
            params.pinnedTools.map((t) => getFullPath(t.toolId) ?? t.toolId),
          ),
        ]
      : [...getDefaultToolIdsForFolder(params.user, params.rootFolderId)]; // agent mode = folder+role-appropriate default tool set

    // Inject pinned remote tools (from availableTools) into visible set.
    // Remote tools use "instanceId__toolName" format and are only in availableTools
    // (permissions). They must also be in pinnedTools for the AI to see them.
    if (params.availableTools) {
      const visibleSet = new Set(visibleToolIds);
      for (const tool of params.availableTools) {
        if (tool.toolId.includes("__") && !visibleSet.has(tool.toolId)) {
          visibleToolIds.push(tool.toolId);
        }
      }
    }

    // Build activeToolNames set (permission layer for fallback execution)
    // Uses preferred names (matching what tool-error-handler receives as part.toolName)
    // null = all tools allowed (no restriction)
    let activeToolNames: Set<string> | null = null;
    if (params.availableTools) {
      activeToolNames = new Set<string>();
      for (const toolConfig of params.availableTools) {
        activeToolNames.add(resolveToolIdToPreferredName(toolConfig.toolId));
      }
    }

    // An attachment already gives the model the exact source. Show the
    // relevant tool schemas so it can act on that source without looking
    // for a storage path. The turn's permissions and confirmations still apply.
    const chatFiles =
      chatMediaNames(params.toolExecutionContext)?.files() ?? [];
    const incognitoFolderId: string = DefaultFolderId.INCOGNITO;
    const mediaTools = [
      ...(chatFiles.some(({ mimeType }) => mimeType.startsWith("image/"))
        ? [IMAGE_CROP_ALIAS]
        : []),
      ...(!params.user.isPublic &&
      params.rootFolderId !== incognitoFolderId &&
      chatFiles.length > 0
        ? [CORTEX_SAVE_MEDIA_ALIAS]
        : []),
    ];
    for (const alias of mediaTools) {
      if (
        (activeToolNames === null || activeToolNames.has(alias)) &&
        !visibleToolIds.some((id) => resolveToolIdToPreferredName(id) === alias)
      ) {
        visibleToolIds.push(getFullPath(alias) ?? alias);
      }
    }

    const needsFlatSchemas =
      modelConfig.apiProvider === ApiProvider.OPENROUTER &&
      modelConfig.id === ChatModelId.MINIMAX_M3_1_FLASH;
    if (needsFlatSchemas) {
      // A tool the prompt only names would be left to execute-tool, whose
      // nested arguments this route loses (see below).
      const named = toolsNamedInPrompt(
        `${params.systemPrompt}\n${params.trailingPrompt ?? ""}`,
      );
      const visible = new Set(visibleToolIds.map(resolveToolIdToPreferredName));
      for (const alias of FLAT_SCHEMA_NAMED_TOOLS) {
        const name = resolveToolIdToPreferredName(alias);
        if (
          named.has(name) &&
          !visible.has(name) &&
          (activeToolNames === null || activeToolNames.has(name))
        ) {
          visibleToolIds.push(alias);
        }
      }
    }

    let nativeCandidates: readonly string[] = [];
    if (modelConfig.apiProvider === ApiProvider.OPENUNCENSORED) {
      switch (modelConfig.providerModel) {
        case "glm-5.3-uncensored":
          nativeCandidates = [
            CORTEX_EDIT_ALIAS,
            CORTEX_READ_ALIAS,
            // A long file body has one JSON encoding when sent directly.
            CORTEX_WRITE_ALIAS,
            FETCH_URL_ALIAS,
            IMAGE_GEN_ALIAS,
            // Inside execute-tool a script is JSON in JSON: this host sent 45
            // of them as a broken string (prod 2026-12-26 8iUbp1fJ).
            RUN_CODE_ALIAS,
            THREAD_RENAME_ALIAS,
            WEB_SEARCH_ALIAS,
          ];
          break;
        case "glm-5.3-flash-uncensored":
          nativeCandidates = [
            CORTEX_EDIT_ALIAS,
            CORTEX_READ_ALIAS,
            CORTEX_SEARCH_ALIAS,
            CORTEX_WRITE_ALIAS,
            MEDIA_HISTORY_ALIAS,
            RUN_CODE_ALIAS,
            THREAD_MESSAGES_ALIAS,
            THREAD_RENAME_ALIAS,
          ];
          break;
      }
    } else if (needsFlatSchemas) {
      // This route drops or flattens the nested arguments of execute-tool
      // whatever the target is: in ten days on prod 31 of 33 wrapped calls
      // that named no target failed, 23 of them with no arguments at all.
      // The shape of the wrapper's own schema makes no difference (four
      // variants compared 2026-12-28). Every visible local tool gets its own flat schema.
      nativeCandidates = visibleToolIds
        .filter((id) => !id.includes("__"))
        .map((id) => resolveToolIdToPreferredName(id))
        .filter((name) => name !== EXECUTE_TOOL_ALIAS);
    } else if (
      modelConfig.id === ChatModelId.UNCENSORED_LM_V1_2 ||
      (modelConfig.apiProvider === ApiProvider.NANO_GPT &&
        modelConfig.id === ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED)
    ) {
      nativeCandidates = [IMAGE_GEN_ALIAS];
    }
    // Public threads use the direct rename call described in their system prompt.
    const publicFolderId: string = DefaultFolderId.PUBLIC;
    const isPublicFolder = params.rootFolderId === publicFolderId;
    const offerPublicRename =
      isPublicFolder &&
      !params.deniedToolIds?.has(THREAD_RENAME_ALIAS) &&
      (activeToolNames === null || activeToolNames.has(THREAD_RENAME_ALIAS)) &&
      (
        await readThreadForRenamePrompt(
          params.toolExecutionContext.threadId,
          params.user,
          params.logger,
          params.locale,
        )
      )?.rootFolderId === DefaultFolderId.PUBLIC;
    if (offerPublicRename) {
      if (
        !visibleToolIds.some(
          (id) => resolveToolIdToPreferredName(id) === THREAD_RENAME_ALIAS,
        )
      ) {
        visibleToolIds.push(THREAD_RENAME_ALIAS);
      }
      nativeCandidates = [
        ...new Set([...nativeCandidates, THREAD_RENAME_ALIAS]),
      ];
    } else if (isPublicFolder) {
      activeToolNames?.delete(THREAD_RENAME_ALIAS);
    }

    const nativeToolAliases = nativeCandidates.filter(
      (alias) => activeToolNames === null || activeToolNames.has(alias),
    );

    const toolsResult = await loadTools({
      requestedTools: visibleToolIds.filter((id) => {
        const name = resolveToolIdToPreferredName(id);
        return (
          !params.deniedToolIds?.has(name) &&
          (name !== THREAD_RENAME_ALIAS || !isPublicFolder || offerPublicRename)
        );
      }),
      user: params.user,
      locale: params.locale,
      logger: params.logger,
      systemPrompt: params.systemPrompt,
      trailingPrompt: params.trailingPrompt,
      nativeToolAliases,
      mayCallNamedTool: (name) =>
        !params.deniedToolIds?.has(name) &&
        (activeToolNames === null || activeToolNames.has(name)) &&
        (name !== THREAD_RENAME_ALIAS || !isPublicFolder || offerPublicRename),
      toolConfirmationConfig,
      toolExecutionContext: params.toolExecutionContext,
    });

    // Build toolsConfig from toolsMeta (which has credits + requiresConfirmation from the loaded endpoints)
    // Client config overrides endpoint definition; confirmed tools are never re-confirmed
    const toolsConfig = new Map<
      string,
      { requiresConfirmation?: boolean; credits: number; label: string }
    >();
    for (const [toolName, meta] of toolsResult.toolsMeta) {
      const { credits, label } = meta;
      if (confirmedToolNames.has(toolName)) {
        toolsConfig.set(toolName, {
          requiresConfirmation: false,
          credits,
          label,
        });
      } else {
        const clientConfig = clientConfirmationConfig.get(toolName);
        toolsConfig.set(toolName, {
          requiresConfirmation: clientConfig ?? meta.requiresConfirmation,
          credits,
          label,
        });
      }
    }

    // Also inject client confirmation config for tools NOT in pinnedTools (fallback tools).
    // When the model calls a tool via fallback, tool-error-handler looks up toolsConfig.
    // Without this, client-specified requiresConfirmation: true is silently ignored for
    // tools that aren't in the visible/loaded set.
    for (const [toolName, requiresConfirmation] of clientConfirmationConfig) {
      if (!toolsConfig.has(toolName) && !confirmedToolNames.has(toolName)) {
        toolsConfig.set(toolName, {
          requiresConfirmation,
          credits: 0,
          label: toolName,
        });
      }
    }

    params.logger.debug("[AI Stream] Tools loaded", {
      visibleToolCount: toolsResult.tools
        ? Object.keys(toolsResult.tools).length
        : 0,
      hasTools: !!toolsResult.tools,
      isAgentMode,
      toolsConfigSize: toolsConfig.size,
      availableToolsCount: activeToolNames?.size ?? "all",
    });

    return {
      tools: toolsResult.tools,
      toolsConfig,
      activeToolNames,
      systemPrompt: toolsResult.systemPrompt,
    };
  }
}
