/** Which tools a turn offers, and the media names it may use in them. */

import "server-only";

import { getPreferredName } from "next-vibe/core/core-utils/path";
import { takesChatMedia } from "next-vibe/platforms/ai/chat-arguments";

import {
  hasSomeoneToAsk,
  type ToolExecutionContext,
} from "../../../../core/execution-context";
import { EXECUTE_TOOL_ALIAS } from "../../../../execute-tool/constants";
import { startChatMediaNames } from "../../../chat/storage/chat-media-names";
import type { resolveAgentContext } from "../../../skills/resolve/resolve-context";
import { isOwnerMetered } from "../../../usage-meter/policy";
import type { ChatModelOption } from "../../models";
import type { AiStreamPostRequestOutput } from "../../stream/definition";
import { mediaModelsNote } from "../context/media-models-note";
import {
  type TurnMediaModels,
  withoutUnavailableMediaTools,
} from "./media-models";
import type { AiStreamSetupParams, StreamSetupResult } from "./setup";
import { ToolsSetupHandler } from "./tools-setup-handler";

type ToolConfig = Awaited<ReturnType<typeof resolveAgentContext>>;

export function nameChatMedia({
  params,
  modelConfig,
  mediaModels,
  pickedMediaModels,
  resolvedToolConfig,
  walletBalance,
  toolExecutionContext,
}: {
  params: AiStreamSetupParams;
  modelConfig: ChatModelOption;
  mediaModels: TurnMediaModels;
  pickedMediaModels: NonNullable<ToolExecutionContext["pickedMediaModels"]>;
  resolvedToolConfig: ToolConfig;
  walletBalance: number;
  toolExecutionContext: ToolExecutionContext;
}): void {
  const { locale, logger, user } = params;
  const {
    effectiveImageGenModel,
    effectiveMusicGenModel,
    effectiveVideoGenModel,
    mediaChoices,
  } = mediaModels;
  // API clients bring their own tools; a relayed turn brings the caller's.
  const callable = resolvedToolConfig.availableTools;
  const ownTools = modelConfig.supportsTools && !params.toolsOverride;
  const mayCallTool = (name: string): boolean =>
    !resolvedToolConfig.deniedToolIds.has(name) &&
    (!callable ||
      callable.some(({ toolId }) => getPreferredName(toolId) === name));
  const offersMediaTools = params.toolsOverride
    ? modelConfig.supportsTools &&
      params.relayReceiver === true &&
      Object.hasOwn(params.toolsOverride, EXECUTE_TOOL_ALIAS)
    : ownTools &&
      (!callable ||
        callable.some(({ toolId }) => {
          const name = getPreferredName(toolId);
          return takesChatMedia(name) && mayCallTool(name);
        }));
  startChatMediaNames(
    toolExecutionContext,
    user,
    locale,
    logger,
    offersMediaTools,
    // A relayed turn runs its tools, and so their models, at the caller.
    ownTools
      ? mediaModelsNote({
          image: effectiveImageGenModel ?? undefined,
          video: effectiveVideoGenModel ?? undefined,
          choices: mediaChoices,
          music: effectiveMusicGenModel ?? undefined,
          picked: pickedMediaModels,
          someoneToAsk: hasSomeoneToAsk(toolExecutionContext),
          mayCall: mayCallTool,
          // An owner's own runs are metered, never refused for credits.
          balance: isOwnerMetered(user) ? undefined : walletBalance,
        })
      : "",
  );
}

export async function chooseTools({
  params,
  data,
  modelConfig,
  mediaModels,
  resolvedToolConfig,
  systemPrompt,
  trailingSystemMessage,
  toolConfirmationResults,
  toolExecutionContext,
}: {
  params: AiStreamSetupParams;
  data: AiStreamPostRequestOutput;
  modelConfig: ChatModelOption;
  mediaModels: TurnMediaModels;
  resolvedToolConfig: ToolConfig;
  systemPrompt: string;
  trailingSystemMessage: StreamSetupResult["trailingSystemMessage"];
  toolConfirmationResults: StreamSetupResult["toolConfirmationResults"];
  toolExecutionContext: ToolExecutionContext;
}): Promise<
  Pick<
    StreamSetupResult,
    "activeToolNames" | "systemPrompt" | "tools" | "toolsConfig"
  >
> {
  const { locale, logger, user } = params;
  // Apply deniedTools filter: strip blocked tools from both visible and active sets.
  // This is a hard block - denied tools cannot be seen or executed regardless of cascade.
  const applyDeniedFilter = <T extends { toolId: string }>(
    tools: T[] | null | undefined,
  ): T[] | null | undefined => {
    if (resolvedToolConfig.deniedToolIds.size === 0 || !tools) {
      return tools;
    }
    return tools.filter(
      (t) => !resolvedToolConfig.deniedToolIds.has(getPreferredName(t.toolId)),
    );
  };

  // When toolsOverride is provided (API provider mode), skip server-side tool loading
  // entirely and use only the client-provided tools. This ensures zero server tools
  // leak to API consumers.
  return params.toolsOverride
    ? !modelConfig.supportsTools
      ? {
          // Toolless models (native image gen) can NEVER receive tool schemas —
          // even relayed overrides. Same gate as setupStreamingTools: sending
          // tools makes the model mimic/attempt tool calls instead of doing
          // its native job. Tool history is flattened to text by the
          // converter; the loop runs a single tool-free turn.
          tools: undefined,
          toolsConfig: new Map<
            string,
            { requiresConfirmation?: boolean; credits: number; label: string }
          >(),
          activeToolNames: null,
          systemPrompt,
        }
      : {
          tools: params.toolsOverride,
          toolsConfig: new Map<
            string,
            { requiresConfirmation?: boolean; credits: number; label: string }
          >(),
          activeToolNames: new Set<string>(Object.keys(params.toolsOverride)),
          systemPrompt,
        }
    : await ToolsSetupHandler.setupStreamingTools({
        modelConfig,
        // Tool config cascade: resolvedToolConfig (from favorite/skill) is authoritative.
        // deniedTools are stripped from both sets before reaching the AI SDK.
        pinnedTools: withoutUnavailableMediaTools(
          applyDeniedFilter(resolvedToolConfig.pinnedTools),
          data.model,
          mediaModels,
        ),
        availableTools: withoutUnavailableMediaTools(
          applyDeniedFilter(resolvedToolConfig.availableTools),
          data.model,
          mediaModels,
        ),
        deniedToolIds: resolvedToolConfig.deniedToolIds,
        confirmationOverrides: resolvedToolConfig.availableTools,
        rootFolderId: data.rootFolderId,
        user,
        locale,
        logger,
        systemPrompt,
        trailingPrompt: trailingSystemMessage,
        toolConfirmationResults,
        toolExecutionContext,
      });
}
