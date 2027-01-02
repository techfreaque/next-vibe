/**
 * Tool Call Renderer Component
 * 100% definition-driven rendering of tool calls
 *
 * This component:
 * 1. Loads endpoint definition from registry
 * 2. Merges args + result into single data object
 * 3. Passes merged data to WidgetRenderer with root field definition
 * 4. Widget system handles ALL rendering based on field usage metadata
 * 5. Works for ANY endpoint - zero hardcoded logic
 *
 * Design Principles:
 * - 100% definition-driven - NO hardcoded REQUEST/RESPONSE sections
 * - Field usage metadata controls what renders where
 * - Definition decides: combined view, separate sections, custom layout
 * - Reuses existing widget system completely
 */

"use client";
import { DOM_IDS } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/layout";
import { CORTEX_PREVIEWED_ALIASES } from "next-vibe/agent/cortex/constants";
import { IMAGE_GEN_ALIAS } from "next-vibe/agent/media/image-generation/constants";
import { ImageRefusalAction } from "next-vibe/agent/media/image-generation/refusal-action";
import { getMediaModelName } from "next-vibe/agent/media/media-studio/model-name";
import { MUSIC_GEN_ALIAS } from "next-vibe/agent/media/music-generation/constants";
import { VIDEO_GEN_ALIAS } from "next-vibe/agent/media/video-generation/constants";
import { ToolConsentAction } from "next-vibe/agent/models/uncensored-consent/widget/tool-consent-action";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { Methods } from "next-vibe/core/definition/enums";
import { definitionLoader } from "next-vibe/core/definition/loader";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { type WidgetData, WidgetDataSchema } from "next-vibe/core/utils/json";
import { ApprovalTargetProvider } from "next-vibe/execute-tool/approval-target";
import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";
import { endpoints as cancelCallEndpoints } from "next-vibe/execute-tool/call-control/cancel/definition";
import { endpoints as detachCallEndpoints } from "next-vibe/execute-tool/call-control/detach/definition";
import { endpoints as resumeWhenDoneEndpoints } from "next-vibe/execute-tool/call-control/resume-when-done/definition";
import { changedNames, readCallInput } from "next-vibe/execute-tool/call-input";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import type {
  ApprovedRequest,
  ToolDecision,
} from "next-vibe/execute-tool/tool-confirmation";
import { splitToolTarget } from "next-vibe/execute-tool/tool-target";
import { UnshownValues } from "next-vibe/execute-tool/unshown-values";
import { useCardRequest } from "next-vibe/execute-tool/use-card-request";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { type EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { endpoints as cronIdEndpoints } from "next-vibe/tasks/cron/[id]/definition";
import { Button, type ButtonMouseEvent } from "next-vibe/ui/components/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "next-vibe/ui/components/collapsible";
import { Div, type DivMouseEvent } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { X } from "next-vibe/ui/components/icons/X";
import { Pre } from "next-vibe/ui/components/pre";
import { Span } from "next-vibe/ui/components/span";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { RootWidgetSuspenseContext } from "next-vibe/unified-ui/_shared/widget-suspense";
import { scopedTranslation as reactScopedTranslation } from "next-vibe/unified-ui/hooks/i18n";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { NavigationStackProvider } from "next-vibe/unified-ui/hooks/use-navigation-stack";
import { EndpointRenderer } from "next-vibe/unified-ui/renderers/web/EndpointRenderer";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { readResourceRecord } from "next-vibe/unified-ui/templates/collection/projection";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import { type IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";
import type { JSX } from "react";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import type { UseFormProps, UseFormReturn } from "react-hook-form";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { pathToAliasMap } from "@/generated/endpoints/alias-map";

import {
  isNativeToolName,
  type NativeCli,
  parseNativeToolName,
} from "../../../../../ai-stream/providers/native-agent/tool-name";
import type { ToolCall } from "../../../../db";
import { useChatNavigationStore } from "../../../../hooks/use-chat-navigation-store";
import { scopedTranslation as chatTranslation } from "../../../../i18n";
import { isDeletedMediaResult } from "../../../../storage/deleted-media";
import { DeletedMediaPlaceholder } from "../../../../storage/deleted-media-placeholder";
import { readStoredChatMediaResult } from "../../../../storage/tool-media-result";
import { readImageToolRefusal } from "./image-tool-refusal";
import { ToolCallErrorKeyContext } from "./tool-call-outcome-context";
import {
  argumentsForDisplay,
  hasToolAnswer,
  isParkedInBackground,
  isStillBeingMade,
  isToolCallDone,
  isToolDeclined,
  isToolStopped,
  mediaStopNote,
  resolveInnerCall,
  unwrapDirectToolResult,
} from "./tool-call-result";
import { toolNeedsUncensoredConsent } from "./tool-consent";
import { getCallDefinitions, type ToolDefinitions } from "./tool-definitions";
import { getDefinitionOpenState } from "./tool-open-state";

const NATIVE_CLI_LABELS: Record<NativeCli, string> = {
  claude: "Claude",
  codex: "Codex",
  agy: "Antigravity",
  "open-code": "OpenCode",
};

const toolAliases = new Map<string, string>(Object.entries(pathToAliasMap));

/** Older tool messages can store a serialized result instead of a JSON value. */
function parseStoredToolResult(result: string): WidgetData {
  try {
    const parsed = WidgetDataSchema.safeParse(JSON.parse(result));
    return parsed.success ? parsed.data : result;
  } catch {
    return result;
  }
}

/**
 * A call that stands open in the answer shows twice: its `result` there, and
 * its `details` (arguments, code, log) as a closed card in the fold.
 */
export type ToolCardPart = "result" | "details";

interface ToolCallRendererProps {
  toolCall: ToolCall;
  locale: CountryLanguage;
  user: JwtPayloadType; // JWT payload for permission checks when loading definitions
  defaultOpen?: boolean;
  threadId: string;
  messageId: string;
  toolIndex?: number;
  logger: EndpointLogger;
  /** Override the platform used for definition loading (default: NEXT_PAGE) */
  platformOverride?: Platform;
  collapseState?: {
    isCollapsed: (
      key: {
        messageId: string;
        sectionType: "thinking" | "tool";
        sectionIndex: number;
      },
      autoCollapsed: boolean,
    ) => boolean;
    toggleCollapse: (
      key: {
        messageId: string;
        sectionType: "thinking" | "tool";
        sectionIndex: number;
      },
      currentState: boolean,
    ) => void;
  };
  /** Gets the whole request the card shows, or nothing when nobody edited it. */
  onConfirm?: (approved: ApprovedRequest | undefined) => void;
  onCancel?: () => void;
  /** Decision state for batch mode - used to style buttons and manage collapse */
  decision?: ToolDecision;
  part?: ToolCardPart;
  /** Definitions the chat has loaded already: no placeholder before them. */
  definitions?: ToolDefinitions;
}

function expandsByDefault(
  definition: CreateApiEndpointAny,
  part: ToolCardPart | undefined,
): boolean | undefined {
  return part ? part === "result" : definition.defaultExpanded;
}

/**
 * Tool Call Renderer Component
 * Main component that orchestrates tool call rendering
 */
export function ToolCallRenderer({
  toolCall,
  locale,
  defaultOpen = false,
  threadId,
  messageId,
  toolIndex = 0,
  collapseState,
  user,
  onConfirm,
  onCancel,
  decision,
  logger,
  platformOverride,
  part,
  definitions,
}: ToolCallRendererProps): JSX.Element {
  const { t } = reactScopedTranslation.scopedT(locale);
  const loadPlatform = platformOverride ?? Platform.NEXT_PAGE;
  const nativeTool = toolCall.native ?? parseNativeToolName(toolCall.toolName);
  const isNativeTool =
    Boolean(nativeTool) || isNativeToolName(toolCall.toolName);

  // Determine if tool is waiting for user confirmation
  const isWaitingForConfirmation = Boolean(toolCall.waitingForConfirmation);

  const getIsOpen = (): boolean => {
    // If a decision has been made in batch mode, collapse the tool
    if (decision && decision.type !== "pending") {
      return false;
    }
    // Always open when waiting for confirmation
    if (isWaitingForConfirmation) {
      return true;
    }
    if (collapseState && messageId !== undefined) {
      return !collapseState.isCollapsed(
        { messageId, sectionType: "tool", sectionIndex: toolIndex },
        !defaultOpen,
      );
    }
    return defaultOpen;
  };
  const [isOpen, setIsOpen] = useState(getIsOpen);

  const [known] = useState(() =>
    definitions ? getCallDefinitions(toolCall, definitions) : null,
  );
  const [definition, setDefinition] = useState<CreateApiEndpointAny | null>(
    known?.outer ?? null,
  );

  // When outer tool is execute-tool, also load the inner tool definition for display title
  // Keyed by the tool name it was loaded for - a different name derives null and reloads
  const [loadedInnerTool, setLoadedInnerTool] = useState<{
    name: string;
    definition: CreateApiEndpointAny;
  } | null>(known?.inner ?? null);

  const [unreadyApprovalDetails, setUnreadyApprovalDetails] = useState(0);
  const blockApproval = useCallback(() => {
    setUnreadyApprovalDetails((count) => count + 1);
    return (): void => setUnreadyApprovalDetails((count) => count - 1);
  }, []);

  // Create a form for managing the tool parameters when waiting for confirmation
  const toolArgs = readResourceRecord(toolCall.args);
  const isExecuteTool = Boolean(
    definition?.aliases?.includes(EXECUTE_TOOL_ALIAS),
  );
  const wrappedToolName =
    (isExecuteTool || toolCall.toolName === EXECUTE_TOOL_ALIAS) &&
    typeof toolArgs?.toolName === "string"
      ? toolArgs.toolName
      : null;
  const target = splitToolTarget(wrappedToolName ?? toolCall.toolName);
  const targetInstanceId =
    target.instanceId ??
    (wrappedToolName !== null && typeof toolArgs?.instanceId === "string"
      ? toolArgs.instanceId
      : undefined);
  // An execute-tool call asks with the card of the tool it runs. When that
  // tool runs on another instance, only a card that asks that instance will
  // do: any other would show what is stored here.
  const askedDefinition =
    isWaitingForConfirmation &&
    loadedInnerTool !== null &&
    loadedInnerTool.name === wrappedToolName &&
    (targetInstanceId === undefined ||
      loadedInnerTool.definition.aliases?.some((alias) =>
        CORTEX_PREVIEWED_ALIASES.includes(alias),
      ))
      ? loadedInnerTool.definition
      : null;
  const askedArgs = askedDefinition
    ? readResourceRecord(toolArgs?.input)
    : toolArgs;
  // The definition is loaded at runtime, so the form has dynamic field names.
  // `values`: a call that is still streaming in gets its arguments later.
  // It is only drawn once its definition is here, which says what fits a field.
  const formDefinition = askedDefinition ?? definition;
  // It holds what the tool will run, not the words the model wrote for it.
  const card = useCardRequest({
    definition: formDefinition,
    args: askedArgs,
    target: { toolName: target.toolName, instanceId: targetInstanceId },
    waiting: isWaitingForConfirmation,
    user,
    logger,
  });
  const confirmationFormOptions: UseFormProps = {
    defaultValues: card.initial,
    values: card.initial,
  };
  const confirmationForm = useForm(confirmationFormOptions);
  // The card of a tool that reads data brings its own form.
  const [readForm, setReadForm] = useState<UseFormReturn | null>(null);
  const editedValues = useWatch({
    control: (readForm ?? confirmationForm).control,
    disabled: !isWaitingForConfirmation,
  });

  // Validate tool args against definition schema and show field-level errors
  // Only run validation when the tool is expanded (not collapsed)
  const hasValidatedRef = useRef(false);

  useEffect(() => {
    // Only validate when the tool is open
    if (!isOpen) {
      return;
    }

    if (!toolCall.error || !definition || !toolCall.args) {
      // Clear errors when no error or no definition loaded yet
      if (hasValidatedRef.current) {
        confirmationForm.clearErrors();
      }
      return;
    }

    const readArgs = toolArgs
      ? readCallInput(definition.formSchema, toolArgs).values
      : toolCall.args;
    const schemas = [
      definition.requestSchema,
      toolArgs ? definition.requestUrlPathParamsSchema : undefined,
    ];
    confirmationForm.clearErrors();
    for (const schema of schemas) {
      if (!schema || schema instanceof z.ZodNever) {
        continue;
      }
      const result = schema.safeParse(readArgs);
      if (!result.success) {
        for (const issue of result.error.issues) {
          if (issue.path.length > 0) {
            confirmationForm.setError(issue.path.join("."), {
              type: issue.code,
              message: issue.message,
            });
          }
        }
        break;
      }
    }
    hasValidatedRef.current = true;
  }, [
    isOpen,
    toolCall.error,
    toolCall.args,
    toolArgs,
    definition,
    confirmationForm,
  ]);

  /**
   * Resolve a tool name (possibly with remote instanceId__ prefix) to a canonical
   * alias using the generated alias-map, then load the endpoint definition.
   *
   * Resolution order:
   * 1. Strip remote instanceId__ prefix (e.g. "hermes__agent_chat_threads_GET" → "agent_chat_threads_GET")
   * 2. Look up in pathToAliasMap → canonical alias (e.g. "agent_chat_threads_GET")
   * 3. Fall back to the stripped identifier if not in map
   * 4. Fall back to the original identifier
   */
  const tryLoadIdentifier = useCallback(
    async (identifier: string): ReturnType<typeof definitionLoader.load> => {
      // Strip remote instanceId__ prefix
      const stripped = identifier.includes("__")
        ? identifier.slice(identifier.indexOf("__") + 2)
        : identifier;

      // Resolve via alias-map (may map to itself or to a short alias)
      const canonical =
        toolAliases.get(stripped) ?? toolAliases.get(identifier) ?? stripped;

      // Try canonical alias first, then stripped, then original
      const candidates = [...new Set([canonical, stripped, identifier])];

      for (const candidate of candidates) {
        const result = await definitionLoader.load({
          identifier: candidate,
          platform: loadPlatform,
          user,
          logger,
          locale,
          skipAccessValidation: part === "result",
        });
        if (result.success) {
          return result;
        }
      }

      // Return final failure (last candidate)
      return definitionLoader.load({
        identifier: canonical,
        platform: loadPlatform,
        user,
        logger,
        locale,
      });
    },
    [loadPlatform, user, logger, locale, part],
  );

  useEffect(() => {
    // Skip if definition is already loaded. Native agent built-in tools
    // (native:<cli>:<tool>) have no endpoint definition to load.
    if (
      definition ||
      isNativeTool ||
      !toolCall.toolName ||
      toolCall.isInputStreaming
    ) {
      return;
    }

    const loadDef = async (): Promise<void> => {
      const result = await tryLoadIdentifier(toolCall.toolName);
      if (result.success) {
        setDefinition(result.data);
        // Apply definition's defaultExpanded once loaded, but only if there's no user override.
        // For defaultExpanded=true tools: collapsed while executing/backgrounded, expanded
        // once done (the completion effect below re-opens when the result arrives).
        // A call waiting for confirmation stays open (its Confirm/Deny live inside).
        const openState = getDefinitionOpenState(
          expandsByDefault(result.data, part),
          {
            isPartial: toolCall.isPartial,
            result: toolCall.result,
            error: toolCall.error,
            waitingForConfirmation: toolCall.waitingForConfirmation,
            status: toolCall.status,
            callbackMode: toolCall.callbackMode,
          },
        );
        if (openState !== null) {
          const hasUserOverride =
            collapseState &&
            messageId !== undefined &&
            collapseState.isCollapsed(
              { messageId, sectionType: "tool", sectionIndex: toolIndex },
              !expandsByDefault(result.data, part),
            ) !== !expandsByDefault(result.data, part);
          if (!hasUserOverride) {
            setIsOpen(openState);
          }
        }
      }
    };
    void loadDef();
  }, [
    toolCall.toolName,
    toolCall.isInputStreaming,
    toolCall.isPartial,
    toolCall.result,
    toolCall.error,
    toolCall.waitingForConfirmation,
    toolCall.status,
    toolCall.callbackMode,
    isNativeTool,
    definition,
    tryLoadIdentifier,
    collapseState,
    messageId,
    toolIndex,
    part,
  ]);

  const isAwaitTaskOuter = Boolean(
    definition?.aliases?.includes(AWAIT_TASK_ALIAS),
  );

  const innerCall = resolveInnerCall(toolCall, {
    isExecuteTool,
    isAwaitTaskOuter,
  });
  const innerToolName = innerCall?.name;
  // The actual tool's args and result, not the wrapper's.
  const innerToolRequest = innerCall?.request;
  const isAnswered = hasToolAnswer(toolCall);
  const innerToolResponse = isAnswered ? innerCall?.response : undefined;

  const innerToolDefinition =
    innerToolName && loadedInnerTool?.name === innerToolName
      ? loadedInnerTool.definition
      : null;
  const wrappedVideoDefinition = innerToolDefinition?.aliases?.includes(
    VIDEO_GEN_ALIAS,
  )
    ? innerToolDefinition
    : null;

  // The model that ran; on a card that waits, the one the call asks for.
  const previewedEdits = isWaitingForConfirmation
    ? readResourceRecord(WidgetDataSchema.safeParse(editedValues).data)
    : undefined;
  const askedInput =
    (askedDefinition && !wrappedVideoDefinition) || !isExecuteTool
      ? { ...(askedArgs ?? {}), ...previewedEdits }
      : innerToolRequest;
  const askedModel =
    isWaitingForConfirmation &&
    askedInput !== null &&
    typeof askedInput === "object" &&
    "model" in askedInput &&
    typeof askedInput.model === "string"
      ? askedInput.model
      : undefined;
  const mediaModelName = getMediaModelName(
    readStoredChatMediaResult(toolCall)?.model ?? askedModel,
  );

  useEffect((): (() => void) => {
    if (!innerToolName) {
      return () => undefined;
    }
    // Skip if already loaded — open state is set once on first load, not on every toolCall update
    if (innerToolDefinition) {
      return () => undefined;
    }
    const abort = new AbortController();
    const load = async (): Promise<void> => {
      const result = await tryLoadIdentifier(innerToolName);
      if (!abort.signal.aborted && result.success) {
        setLoadedInnerTool({ name: innerToolName, definition: result.data });
        // Same rule as the outer definition: a waiting call stays open.
        const openState = getDefinitionOpenState(
          expandsByDefault(result.data, part),
          {
            isPartial: toolCall.isPartial,
            result: toolCall.result,
            error: toolCall.error,
            waitingForConfirmation: toolCall.waitingForConfirmation,
            status: toolCall.status,
            callbackMode: toolCall.callbackMode,
          },
        );
        if (openState !== null) {
          const hasUserOverride =
            collapseState &&
            messageId !== undefined &&
            collapseState.isCollapsed(
              { messageId, sectionType: "tool", sectionIndex: toolIndex },
              !expandsByDefault(result.data, part),
            ) !== !expandsByDefault(result.data, part);
          if (!hasUserOverride) {
            setIsOpen(openState);
          }
        }
      }
    };
    void load();
    return () => {
      abort.abort();
    };
  }, [
    innerToolName,
    innerToolDefinition,
    tryLoadIdentifier,
    collapseState,
    messageId,
    toolIndex,
    toolCall.isPartial,
    toolCall.result,
    toolCall.error,
    toolCall.waitingForConfirmation,
    toolCall.status,
    toolCall.callbackMode,
    part,
  ]);

  // defaultExpanded tools stay collapsed while executing (the definition-load
  // effects see currentlyLoading/isBackground and set closed) — but those effects
  // only run once per definition, so re-evaluate here and expand once the call
  // finishes and the result/error arrives. Adjusted during render on the
  // not-ready -> ready transition.
  const expandDefinition = innerToolDefinition ?? definition;
  const isCallTerminal =
    toolCall.status === "completed" || toolCall.status === "failed";
  const isCallDone =
    Boolean(toolCall.result) || Boolean(toolCall.error) || isCallTerminal;
  // Background dispatch acks carry a result ({hint, taskId}) but the call is
  // still parked — only the injected final result (terminal status or a
  // deferred backfill) counts as done. detach never backfills, so it only
  // expands if a deferred result arrives.
  const isParkedBackground = isParkedInBackground(toolCall);
  const shouldAutoExpand = Boolean(
    expandDefinition &&
    expandsByDefault(expandDefinition, part) &&
    isCallDone &&
    !toolCall.isPartial &&
    !isParkedBackground,
  );
  const [prevShouldAutoExpand, setPrevShouldAutoExpand] = useState(false);
  if (shouldAutoExpand !== prevShouldAutoExpand) {
    setPrevShouldAutoExpand(shouldAutoExpand);
    const hasUserOverride =
      collapseState &&
      messageId !== undefined &&
      collapseState.isCollapsed(
        { messageId, sectionType: "tool", sectionIndex: toolIndex },
        false,
      );
    if (shouldAutoExpand && !hasUserOverride) {
      setIsOpen(true);
    }
  }

  const isPreparing = toolCall.isInputStreaming === true;
  const imageRefusal = readImageToolRefusal(toolCall);
  const isPartial = Boolean(toolCall.isPartial);
  const hasResult = Boolean(toolCall.result);
  const needsUncensoredConsent = toolNeedsUncensoredConsent(toolCall);
  // Detect error: toolCall.error should be an ErrorResponseType (object with success=false).
  // Also detect when toolCall.result is an ErrorResponseType (tool returned fail() without throwing).
  const resultIsError =
    toolCall.result !== null &&
    toolCall.result !== undefined &&
    typeof toolCall.result === "object" &&
    !Array.isArray(toolCall.result) &&
    "success" in toolCall.result &&
    toolCall.result.success === false;
  // status="failed" counts as an error even with no result (e.g. remote task failed with no output)
  const statusIsError = toolCall.status === "failed";
  const hasError =
    Boolean(toolCall.error) ||
    resultIsError ||
    statusIsError ||
    Boolean(imageRefusal) ||
    needsUncensoredConsent;
  // status="completed" or "failed" means the tool finished - don't show loading even if result is null
  // (remote async tasks may complete with no result payload)
  const isTerminalStatus =
    toolCall.status === "completed" || toolCall.status === "failed";
  // detach: fire-and-forget, result in task history only
  const isSentToBackground =
    toolCall.callbackMode === "detach" && !toolCall.isDeferred;
  const stillBeingMade = isStillBeingMade(toolCall);
  const wasStopped = isToolStopped(toolCall) && !stillBeingMade;
  // wakeUp: result will be injected back into thread when ready (only while still pending)
  const isWakeUpBackground =
    toolCall.callbackMode === "wakeUp" &&
    !toolCall.isDeferred &&
    !stillBeingMade &&
    !wasStopped &&
    !isTerminalStatus;
  // wait: stream paused while remote executes
  const isWaitingForRemote =
    toolCall.callbackMode === "wait" &&
    toolCall.status === "pending" &&
    !stillBeingMade;
  // deferred: result arrived async after original stream ended
  const isDeferred = Boolean(toolCall.isDeferred) && !toolCall.isConfirmed;
  // confirmed by user (approve mode): tool was manually approved and executed
  const isConfirmedByUser = Boolean(toolCall.isConfirmed);
  const isDeniedByUser = isToolDeclined(toolCall);
  const isLoading =
    isPartial ||
    (!hasResult &&
      !hasError &&
      !isWaitingForConfirmation &&
      !isTerminalStatus &&
      !wasStopped &&
      !isSentToBackground &&
      !isWakeUpBackground &&
      !isWaitingForRemote &&
      (!isConfirmedByUser || toolCall.status === "pending"));

  /** Extract a displayable error message from toolCall.error or toolCall.result (when it's an ErrorResponseType) */
  const getErrorMessage = (): string => {
    const err = toolCall.error;
    if (err) {
      return err.message;
    }
    // Fallback: toolCall.result is an ErrorResponseType (tool returned fail() without throwing).
    // Display the raw message string - it may be a translation key but WidgetData
    if (
      resultIsError &&
      typeof toolCall.result === "object" &&
      toolCall.result !== null &&
      "message" in toolCall.result &&
      typeof toolCall.result.message === "string"
    ) {
      return toolCall.result.message;
    }
    return "";
  };

  // Starts false so a tool already waiting on mount is forced open (adjusted during render)
  const [wasWaitingForConfirmation, setWasWaitingForConfirmation] =
    useState(false);
  if (isWaitingForConfirmation && !wasWaitingForConfirmation) {
    setIsOpen(true);
    setWasWaitingForConfirmation(true);
  } else if (!isWaitingForConfirmation && wasWaitingForConfirmation) {
    // Tool was just confirmed/declined - collapse it
    setIsOpen(false);
    setWasWaitingForConfirmation(false);
  }
  const [copied, setCopied] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const cancelMutation = useApiMutation(cronIdEndpoints.DELETE, logger, user);

  const handleCancelTask = useCallback(
    (e: ButtonMouseEvent): void => {
      e.stopPropagation();
      const taskId = toolCall.remoteTaskId;
      if (!taskId || isCancelling) {
        return;
      }
      setIsCancelling(true);
      void cancelMutation
        .mutateAsync({
          urlPathParams: { id: taskId },
        })
        .then((result) => {
          if (!result.success) {
            setIsCancelling(false);
          }
          return undefined;
        });
    },
    [cancelMutation, toolCall.remoteTaskId, isCancelling],
  );

  // Mid-flight / parked call-control actions, keyed by callId. For a PARKED wakeUp
  // call the id is pendingCallId; for a LIVE in-flight call it is the toolCallId.
  // detach handles both stages (deliver-signal, else discard-parked+unblock).
  const controlCallId = toolCall.pendingCallId ?? toolCall.toolCallId;

  // Incognito threads live only in localStorage — a backgrounded/revived call has
  // no server-side thread to inject its result into, so only cancel is offered.
  const isIncognito =
    useChatNavigationStore((s) => s.currentRootFolderId) ===
    DefaultFolderId.INCOGNITO;

  const [isDetaching, setIsDetaching] = useState(false);
  const detachMutation = useApiMutation(detachCallEndpoints.POST, logger, user);
  const handleDetach = useCallback(
    (e: ButtonMouseEvent): void => {
      e.stopPropagation();
      if (!controlCallId || isDetaching) {
        return;
      }
      setIsDetaching(true);
      void detachMutation
        .mutateAsync({ requestData: { callId: controlCallId } })
        .then((result) => {
          if (!result.success) {
            setIsDetaching(false);
          }
          return undefined;
        });
    },
    [detachMutation, controlCallId, isDetaching],
  );

  const [isResuming, setIsResuming] = useState(false);
  const resumeMutation = useApiMutation(
    resumeWhenDoneEndpoints.POST,
    logger,
    user,
  );
  const handleResumeWhenDone = useCallback(
    (e: ButtonMouseEvent): void => {
      e.stopPropagation();
      if (!controlCallId || isResuming) {
        return;
      }
      setIsResuming(true);
      void resumeMutation
        .mutateAsync({ requestData: { callId: controlCallId } })
        .then((result) => {
          if (!result.success) {
            setIsResuming(false);
          }
          return undefined;
        });
    },
    [resumeMutation, controlCallId, isResuming],
  );

  const [isCancellingCall, setIsCancellingCall] = useState(false);
  const cancelCallMutation = useApiMutation(
    cancelCallEndpoints.POST,
    logger,
    user,
  );
  const handleCancelCall = useCallback(
    (e: ButtonMouseEvent): void => {
      e.stopPropagation();
      if (!controlCallId || isCancellingCall) {
        return;
      }
      setIsCancellingCall(true);
      void cancelCallMutation
        .mutateAsync({ requestData: { callId: controlCallId } })
        .then((result) => {
          if (!result.success) {
            setIsCancellingCall(false);
          }
          return undefined;
        });
    },
    [cancelCallMutation, controlCallId, isCancellingCall],
  );

  const handleCopyJson = (e: DivMouseEvent): void => {
    e.stopPropagation();

    const payload: {
      toolName: string;
      request?: ToolCall["args"];
      response?: ToolCall["result"];
      error?: ToolCall["error"];
      remoteTaskId?: string;
    } = {
      toolName: toolCall.toolName,
      request: toolCall.rawArgs ?? toolCall.args,
      ...(toolCall.remoteTaskId && { remoteTaskId: toolCall.remoteTaskId }),
    };
    if (toolCall.result) {
      payload.response =
        typeof toolCall.result === "string"
          ? parseStoredToolResult(toolCall.result)
          : toolCall.result;
    }
    if (toolCall.error) {
      payload.error = toolCall.error;
    }
    const text = JSON.stringify(payload, null, 2);
    void copyToClipboard(text, logger, {
      component: "ToolCallRenderer",
      operation: "copyToolCallJson",
    }).then((copiedOk) => {
      if (copiedOk) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
      return undefined;
    });
  };

  const handleToggle = (newState: boolean): void => {
    if (collapseState && messageId !== undefined) {
      const currentState = !collapseState.isCollapsed(
        { messageId, sectionType: "tool", sectionIndex: toolIndex },
        !defaultOpen,
      );
      collapseState.toggleCollapse(
        { messageId, sectionType: "tool", sectionIndex: toolIndex },
        currentState,
      );
      setIsOpen(newState);
    } else {
      setIsOpen(newState);
    }
  };

  const parsedStoredResult =
    typeof toolCall.result === "string"
      ? parseStoredToolResult(toolCall.result)
      : toolCall.result;
  const storedRecord = unwrapDirectToolResult(parsedStoredResult, definition, {
    isExecuteTool,
    isAwaitTaskOuter,
  });
  const directAnswer = isAnswered ? storedRecord : undefined;

  const isDone = isToolCallDone({
    isPartial,
    hasResult,
    hasError,
    isWaitingForConfirmation,
    isParkedBackground,
    status: toolCall.status ?? undefined,
  });

  const innerDisplayData = {
    done: isDone,
    // A card that waits is named after what it holds now.
    request:
      (isWaitingForConfirmation ? askedInput : innerToolRequest) ?? undefined,
    response: innerToolResponse ?? undefined,
  };

  // Resolve display title: use this definition's own title/dynamicTitle.
  // When outer tool is execute-tool and the inner tool definition is loaded,
  // show the inner tool's title directly (so "Generate Image" shows instead of "Execute: generate_image").
  const resolveDisplay = (): {
    displayName: string;
    icon: IconKey | undefined;
  } => {
    if (nativeTool) {
      return {
        displayName: `${NATIVE_CLI_LABELS[nativeTool.cli]}: ${nativeTool.tool}`,
        icon: "terminal",
      };
    }

    // If we have the inner tool resolved, use its title as the display name
    if (innerToolDefinition) {
      const innerScopedT =
        innerToolDefinition.scopedTranslation.scopedT(locale);
      const innerStaticTitle = innerToolDefinition.title
        ? (innerScopedT?.t(innerToolDefinition.title) ?? toolCall.toolName)
        : toolCall.toolName;
      const innerDynamic = innerToolDefinition.dynamicTitle?.(innerDisplayData);
      const innerTitle = innerDynamic
        ? (innerScopedT?.t(innerDynamic.message, innerDynamic.messageParams) ??
          innerStaticTitle)
        : innerStaticTitle;
      return {
        displayName: innerTitle,
        icon: innerToolDefinition.icon ?? definition?.icon,
      };
    }

    const scopedT = definition?.scopedTranslation.scopedT(locale);
    const staticTitle = definition?.title
      ? scopedT?.t(definition.title)
      : toolCall.toolName;

    const displayData = {
      done: isDone,
      request:
        isWaitingForConfirmation && !isExecuteTool
          ? askedInput
          : toolCall.args && typeof toolCall.args === "object"
            ? toolCall.args
            : undefined,
      response:
        directAnswer ??
        (isAnswered && toolCall.result && typeof toolCall.result === "object"
          ? toolCall.result
          : undefined),
    };
    const dynamicResult = definition?.dynamicTitle?.(displayData);
    const resolvedIcon =
      definition?.dynamicIcon?.(displayData) ?? definition?.icon;

    return {
      displayName: dynamicResult
        ? (scopedT?.t(dynamicResult.message, dynamicResult.messageParams) ??
          staticTitle ??
          toolCall.toolName)
        : (staticTitle ?? toolCall.toolName),
      icon: resolvedIcon,
    };
  };

  const { displayName: actionName, icon } = resolveDisplay();
  // Refused: the action never ran, whatever tool it was.
  const displayName = isDeniedByUser
    ? t("widgets.toolCall.deniedTitle", { title: actionName })
    : actionName;

  const dynamicCost =
    innerToolDefinition?.dynamicCredits?.(innerDisplayData) ??
    definition?.dynamicCredits?.({
      request:
        isWaitingForConfirmation && !isExecuteTool
          ? askedInput
          : (toolCall.args ?? undefined),
      response: storedRecord ?? toolCall.result ?? undefined,
    });
  // Their price is known before the run: an estimate until there is a result.
  const isPricedAhead = [
    IMAGE_GEN_ALIAS,
    MUSIC_GEN_ALIAS,
    VIDEO_GEN_ALIAS,
  ].some(
    (alias) =>
      innerToolDefinition?.aliases?.includes(alias) === true ||
      definition?.aliases?.includes(alias) === true,
  );
  // A refused picture can still have cost something.
  const pricedResult = innerCall?.response ?? storedRecord;
  const settledCredits =
    pricedResult &&
    typeof pricedResult === "object" &&
    "creditCost" in pricedResult &&
    typeof pricedResult.creditCost === "number"
      ? pricedResult.creditCost
      : undefined;
  const credits =
    settledCredits ??
    (isPricedAhead && hasError
      ? (toolCall.creditsUsed ?? 0)
      : (dynamicCost ??
        innerToolDefinition?.credits ??
        definition?.credits ??
        toolCall.creditsUsed ??
        0));
  const stopNote = mediaStopNote(
    toolCall,
    innerToolDefinition?.aliases?.[0] ?? definition?.aliases?.[0] ?? "",
  );
  const { t: chatT } = chatTranslation.scopedT(locale);
  const creditsDisplay = credits
    ? isWaitingForConfirmation || (isPricedAhead && isLoading)
      ? `≈ ${chatT(
          credits === 1
            ? "components.credits.credit"
            : "components.credits.credits",
          { count: credits },
        )}`
      : t(
          credits === 1
            ? "widgets.toolCall.creditsUsed_one"
            : "widgets.toolCall.creditsUsed_other",
          { count: credits },
        )
    : null;

  if (isDeletedMediaResult(toolCall.result)) {
    return <DeletedMediaPlaceholder locale={locale} />;
  }

  return (
    <Div
      id={
        isWaitingForConfirmation && messageId
          ? `${DOM_IDS.APPROVAL_PREFIX}${messageId}`
          : undefined
      }
      className={cn(
        "rounded-lg border border-border/50 bg-muted overflow-hidden",
        // As wide as the picture in it.
        part === "result" && "mt-2 max-w-[33.5rem]",
      )}
    >
      <Collapsible open={isOpen} onOpenChange={handleToggle}>
        {/* Header */}
        <CollapsibleTrigger asChild>
          <Div
            className={cn(
              "flex items-center justify-between gap-x-2 gap-y-1 p-3 cursor-pointer",
              part !== "result" && "flex-wrap",
              "hover:bg-accent transition-colors",
            )}
          >
            <Div
              className={cn(
                "flex min-w-0 items-center gap-2",
                part !== "result" && "flex-wrap",
              )}
            >
              {/* Expand/Collapse Icon */}
              {isOpen ? (
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              )}

              <Div className="flex min-w-0 items-center gap-2">
                {icon && (
                  <Icon
                    icon={icon}
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                  />
                )}
                {displayName && (
                  <Span
                    className={cn(
                      "font-medium text-sm",
                      part === "result" ? "truncate" : "break-all",
                    )}
                  >
                    {displayName}
                  </Span>
                )}
              </Div>

              {mediaModelName && (
                <Span
                  className={cn(
                    "text-xs font-medium text-muted-foreground",
                    part === "result" ? "shrink-0" : "break-words",
                  )}
                >
                  {mediaModelName}
                </Span>
              )}

              {/* Loading Indicator */}
              {isLoading && (
                <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
              )}

              {/* Credits */}
              {creditsDisplay && part !== "result" && (
                <Span className="text-xs text-muted-foreground">
                  {creditsDisplay}
                </Span>
              )}
            </Div>

            {/* Status Badge: wraps below the title at narrow widths */}
            <Div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
              {/* Copy JSON button - when expanded and any data is available */}
              {isOpen &&
                part !== "result" &&
                (hasResult || hasError || toolCall.args) && (
                  <Div
                    className="flex items-center gap-1 px-1.5 py-0.5 rounded text-xs text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer"
                    onClick={handleCopyJson}
                  >
                    {copied ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Div>
                )}
              {wasStopped && (
                <Span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                  {t("widgets.toolCall.status.stopped")}
                </Span>
              )}
              {hasError && !isDeniedByUser && !wasStopped && (
                <Span className="text-xs px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">
                  {t("widgets.toolCall.status.error")}
                </Span>
              )}
              {isDeniedByUser && (
                <Span className="text-xs px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">
                  {t(
                    isWakeUpBackground
                      ? "widgets.toolCall.status.deniedWakeUp"
                      : "widgets.toolCall.status.denied",
                  )}
                </Span>
              )}
              {isWaitingForConfirmation && decision?.type === "confirmed" && (
                <Span className="text-xs px-2 py-0.5 rounded-full bg-success/10 text-success dark:text-success">
                  {t("widgets.toolCall.status.pendingConfirmation")}
                </Span>
              )}
              {isWaitingForConfirmation && decision?.type === "declined" && (
                <Span className="text-xs px-2 py-0.5 rounded-full bg-destructive/10 text-destructive dark:text-destructive">
                  {t("widgets.toolCall.status.pendingCancellation")}
                </Span>
              )}
              {isWaitingForConfirmation &&
                (!decision || decision.type === "pending") && (
                  <Span className="text-xs px-2 py-0.5 rounded-full bg-warning/10 text-warning">
                    {t(
                      isWakeUpBackground
                        ? "widgets.toolCall.status.waitingForConfirmationWakeUp"
                        : "widgets.toolCall.status.waitingForConfirmation",
                    )}
                  </Span>
                )}
              {isLoading &&
                (() => {
                  if (isPreparing) {
                    return (
                      <Span
                        aria-live="polite"
                        className="text-xs text-muted-foreground"
                      >
                        {t("widgets.toolCall.status.preparing")}
                      </Span>
                    );
                  }
                  if (stillBeingMade) {
                    return (
                      <Span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-primary">
                        {t("widgets.toolCall.status.stillBeingMade")}
                      </Span>
                    );
                  }
                  const loadingBadge = definition?.statusBadge?.loading;
                  if (loadingBadge) {
                    const scopedT =
                      definition.scopedTranslation.scopedT(locale);
                    return (
                      <Span
                        className={`text-xs px-2 py-0.5 rounded-full ${loadingBadge.color}`}
                      >
                        {scopedT.t(loadingBadge.label)}
                      </Span>
                    );
                  }
                  return (
                    <Span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-primary">
                      {t("widgets.toolCall.status.executing")}
                    </Span>
                  );
                })()}
              {/* Live in-flight controls: cancel / detach / resume-when-done.
                  Shown while a call is actively running so the user can steer it
                  (mirrors the AI-callable call-control tools). */}
              {isLoading &&
                !isPreparing &&
                !stillBeingMade &&
                controlCallId && (
                  <>
                    {!isIncognito && (
                      <>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="h-5 px-1.5 text-xs text-muted-foreground hover:text-foreground"
                          disabled={isDetaching}
                          onClick={handleDetach}
                        >
                          {isDetaching ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            t("widgets.toolCall.actions.runInBackground")
                          )}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="h-5 px-1.5 text-xs text-muted-foreground hover:text-foreground"
                          disabled={isResuming}
                          onClick={handleResumeWhenDone}
                        >
                          {isResuming ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            t("widgets.toolCall.actions.resumeWhenDone")
                          )}
                        </Button>
                      </>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-5 px-1.5 text-xs text-muted-foreground hover:text-destructive"
                      disabled={isCancellingCall}
                      onClick={handleCancelCall}
                    >
                      {isCancellingCall ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <X className="h-3 w-3" />
                      )}
                    </Button>
                  </>
                )}
              {isSentToBackground && (
                <Span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-warning">
                  {t("widgets.toolCall.status.sentToBackground")}
                </Span>
              )}
              {isWakeUpBackground &&
                !isDeniedByUser &&
                !isWaitingForConfirmation && (
                  <>
                    <Span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400">
                      {t(
                        isConfirmedByUser
                          ? "widgets.toolCall.status.confirmedWakeUp"
                          : "widgets.toolCall.status.wakeUpBackground",
                      )}
                    </Span>
                    {toolCall.remoteTaskId && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-5 px-1.5 text-xs text-muted-foreground hover:text-destructive"
                        disabled={isCancelling}
                        onClick={handleCancelTask}
                      >
                        {isCancelling ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <X className="h-3 w-3" />
                        )}
                      </Button>
                    )}
                  </>
                )}
              {isWaitingForRemote && (
                <>
                  <Span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500">
                    {t("widgets.toolCall.status.waitingForRemote")}
                  </Span>
                  {controlCallId && (
                    <>
                      {!isIncognito && (
                        <>
                          {/* detach — run in background, discard result, unblock now */}
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-5 px-1.5 text-xs text-muted-foreground hover:text-foreground"
                            disabled={isDetaching}
                            onClick={handleDetach}
                          >
                            {isDetaching ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              t("widgets.toolCall.actions.runInBackground")
                            )}
                          </Button>
                          {/* resume-when-done — keep waiting in background, revive with result */}
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-5 px-1.5 text-xs text-muted-foreground hover:text-foreground"
                            disabled={isResuming}
                            onClick={handleResumeWhenDone}
                          >
                            {isResuming ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              t("widgets.toolCall.actions.resumeWhenDone")
                            )}
                          </Button>
                        </>
                      )}
                      {/* cancel — interrupt, return an error result */}
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-5 px-1.5 text-xs text-muted-foreground hover:text-destructive"
                        disabled={isCancellingCall}
                        onClick={handleCancelCall}
                      >
                        {isCancellingCall ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <X className="h-3 w-3" />
                        )}
                      </Button>
                    </>
                  )}
                </>
              )}
              {isConfirmedByUser && !isWakeUpBackground && !isDeniedByUser && (
                <Span className="text-xs px-2 py-0.5 rounded-full bg-success/10 text-success">
                  {t("widgets.toolCall.status.confirmed")}
                </Span>
              )}
              {isDeferred && (
                <Span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-500">
                  {t("widgets.toolCall.status.deferred")}
                </Span>
              )}
              {(hasResult || isTerminalStatus) &&
                part !== "result" &&
                !hasError &&
                !isPartial &&
                !isWaitingForConfirmation &&
                !isSentToBackground &&
                !isWakeUpBackground &&
                !isWaitingForRemote &&
                !isDeferred &&
                !isConfirmedByUser &&
                (() => {
                  const doneBadge = definition?.statusBadge?.done;
                  if (doneBadge) {
                    const scopedT =
                      definition.scopedTranslation.scopedT(locale);
                    return (
                      <Span
                        className={`text-xs px-2 py-0.5 rounded-full ${doneBadge.color}`}
                      >
                        {scopedT.t(doneBadge.label)}
                      </Span>
                    );
                  }
                  return (
                    <Span className="text-xs px-2 py-0.5 rounded-full bg-success/10 text-success">
                      {t("widgets.toolCall.status.complete")}
                    </Span>
                  );
                })()}
            </Div>
          </Div>
        </CollapsibleTrigger>

        {stopNote && (
          <Div className="px-3 pb-3 text-xs text-muted-foreground">
            {t(`widgets.toolCall.messages.${stopNote}`)}
          </Div>
        )}

        {needsUncensoredConsent && (
          <ToolConsentAction locale={locale} user={user} logger={logger} />
        )}

        {imageRefusal && (
          <ImageRefusalAction
            args={imageRefusal.args}
            result={imageRefusal.result}
            locale={locale}
            logger={logger}
            user={user}
          />
        )}

        {/* Content */}
        <CollapsibleContent>
          <ToolCallErrorKeyContext.Provider
            value={toolCall.error?.errorType.errorKey ?? null}
          >
            <Div className="border-t border-border/50 bg-card">
              {toolCall.error?.errorType.errorKey ===
                ErrorResponseTypes.VALIDATION_ERROR.errorKey && (
                <Pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words px-4 py-2 text-xs">
                  {JSON.stringify(toolCall.rawArgs ?? toolCall.args, null, 2)}
                </Pre>
              )}
              {/* Deferred result notice */}
              {isDeferred && (
                <Div className="flex items-center gap-2 px-3 py-2 text-xs text-purple-500 bg-purple-500/5 border-b border-purple-500/10">
                  <Span>{t("widgets.toolCall.messages.deferredResult")}</Span>
                </Div>
              )}
              {/* Loading State - show spinner, and endpoint with input data if available */}
              {/* When isPartial with result data, skip this - definition-driven rendering below handles it */}
              {isLoading && !isPartial && !isPreparing && (
                <>
                  <Div className="flex items-center gap-2 text-sm text-muted-foreground p-4">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <Span>{t("widgets.toolCall.messages.executingTool")}</Span>
                  </Div>
                  {definition &&
                    toolCall.args &&
                    typeof toolCall.args === "object" &&
                    !Array.isArray(toolCall.args) && (
                      <Div className="p-4 pt-0">
                        <NavigationStackProvider>
                          <EndpointRenderer
                            user={user}
                            endpoint={definition}
                            locale={locale}
                            data={argumentsForDisplay(
                              toolArgs ?? {},
                              definition,
                            )}
                            logger={logger}
                            disabled={true}
                            response={undefined}
                            platform={loadPlatform}
                          />
                        </NavigationStackProvider>
                      </Div>
                    )}
                </>
              )}

              {/* Error State - Check if it's a declined tool (has args) or a real error */}
              {hasError &&
                !needsUncensoredConsent &&
                (!toolCall.args ||
                  typeof toolCall.args !== "object" ||
                  Array.isArray(toolCall.args)) && (
                  <Div className="p-4">
                    <Div className="rounded-md bg-destructive/10 border border-destructive/20 p-3">
                      <Div className="flex items-start gap-2">
                        <Span className="text-destructive text-sm font-medium">
                          {t("widgets.toolCall.messages.errorLabel")}
                        </Span>
                        <Span className="text-destructive text-sm">
                          {getErrorMessage()}
                        </Span>
                      </Div>
                    </Div>
                  </Div>
                )}

              {/* Loading spinner: definition not yet loaded but confirmation needed */}
              {!isLoading && isWaitingForConfirmation && !definition && (
                <Div className="p-4 flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <Span className="text-sm">
                    {t("widgets.toolCall.status.executing")}
                  </Span>
                </Div>
              )}

              {/* Native agent built-in tool: plain input and result */}
              {!isLoading && isNativeTool && (
                <Div className="p-4 space-y-3">
                  <Div className="space-y-1">
                    <Span className="text-xs font-medium text-muted-foreground">
                      {t("widgets.toolCall.messages.nativeInput")}
                    </Span>
                    <Pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-md bg-muted/50 p-2 text-xs">
                      {JSON.stringify(
                        toolCall.rawArgs ?? toolCall.args ?? {},
                        null,
                        2,
                      )}
                    </Pre>
                  </Div>
                  {toolCall.result !== undefined && (
                    <Div className="space-y-1">
                      <Span className="text-xs font-medium text-muted-foreground">
                        {t("widgets.toolCall.messages.nativeResult")}
                      </Span>
                      <Pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-md bg-muted/50 p-2 text-xs">
                        {typeof toolCall.result === "string"
                          ? toolCall.result
                          : JSON.stringify(toolCall.result, null, 2)}
                      </Pre>
                    </Div>
                  )}
                </Div>
              )}

              {/* Definition-Driven Rendering - handles waiting, completed, partial, and declined states */}
              {(!isLoading || isPartial) &&
                definition &&
                (hasError
                  ? // Declined state - show form fields disabled with error message
                    toolCall.args &&
                    typeof toolCall.args === "object" &&
                    !Array.isArray(toolCall.args)
                  : // Normal states - waiting or completed
                    !hasError) &&
                (() => {
                  const argsObj = argumentsForDisplay(
                    toolArgs ?? {},
                    definition,
                  );
                  const resultObj = { ...directAnswer };
                  if (imageRefusal && resultObj?.refusal) {
                    delete resultObj.refusal;
                  }
                  const mergedData = { ...argsObj, ...resultObj };

                  // Determine state:
                  // - Waiting for confirmation: editable fields with actions owned by the chat card
                  // - Declined: disabled form with error message, no buttons
                  // - Complete: read-only display
                  const isDeclined = Boolean(hasError && toolCall.args);
                  const needsConfirmation =
                    isWaitingForConfirmation && !isDeclined;

                  // Determine if tool has a pending decision in batch mode
                  const isPendingConfirm = decision?.type === "confirmed";
                  const isPendingCancel = decision?.type === "declined";
                  const hasPendingDecision =
                    isPendingConfirm || isPendingCancel;

                  // For GET endpoints in confirmation mode: use EndpointsPage so the endpoint
                  // can auto-fetch its data (respecting its own queryOptions defaults).
                  // We render our own Confirm/Cancel buttons - do NOT pass them to EndpointsPage
                  // to avoid triggering an actual API mutation on confirm.
                  const asked = needsConfirmation ? askedDefinition : null;
                  const previewDefinition = asked ?? definition;
                  const isGetConfirmation =
                    needsConfirmation &&
                    previewDefinition.method === Methods.GET;
                  const parsedPath = isGetConfirmation
                    ? previewDefinition.requestUrlPathParamsSchema.safeParse(
                        card.sent,
                      )
                    : undefined;
                  const urlPathParams = parsedPath?.success
                    ? readResourceRecord(
                        WidgetDataSchema.safeParse(parsedPath.data).data,
                      )
                    : undefined;
                  const nestedRequest =
                    wrappedVideoDefinition && innerToolRequest
                      ? argumentsForDisplay(
                          innerToolRequest,
                          wrappedVideoDefinition,
                        )
                      : undefined;
                  const cardForm = isGetConfirmation
                    ? readForm
                    : confirmationForm;
                  const handleConfirm = (): void => {
                    if (!cardForm) {
                      return;
                    }
                    const { values } = card.run(
                      card.read(cardForm.getValues()),
                    );
                    if (isGetConfirmation) {
                      // Its form goes away: the decided card shows this one.
                      confirmationForm.reset(values);
                    }
                    const isEdited =
                      changedNames(
                        card.run(card.read(card.initial)).values,
                        values,
                      ).length > 0;
                    onConfirm?.(
                      isEdited
                        ? {
                            request: askedDefinition
                              ? { ...toolArgs, input: values }
                              : values,
                          }
                        : undefined,
                    );
                  };

                  const approvalBanner = (
                    previewReady: boolean,
                  ): JSX.Element | false => {
                    const canConfirm =
                      previewReady &&
                      cardForm !== null &&
                      unreadyApprovalDetails === 0 &&
                      (!isPricedAhead ||
                        (dynamicCost !== undefined &&
                          targetInstanceId === undefined));
                    return (
                      isWaitingForConfirmation &&
                      !isDeclined &&
                      !hasPendingDecision && (
                        <Div className="rounded-md bg-warning/10 border border-warning/20 p-3 flex items-center justify-between gap-3 flex-wrap">
                          <Span className="text-warning text-sm font-medium">
                            {t(
                              isWakeUpBackground
                                ? "widgets.toolCall.messages.confirmationRequiredWakeUp"
                                : "widgets.toolCall.messages.confirmationRequired",
                            )}
                          </Span>
                          <Div className="flex gap-2 shrink-0">
                            <Button
                              type="button"
                              size="sm"
                              variant="default"
                              disabled={!canConfirm}
                              onClick={canConfirm ? handleConfirm : undefined}
                              data-testid="tool-confirm-button"
                              aria-label={t("widgets.toolCall.actions.confirm")}
                            >
                              {t("widgets.toolCall.actions.confirm")}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={onCancel}
                              data-testid="tool-deny-button"
                              aria-label={t("widgets.toolCall.actions.deny")}
                            >
                              {t("widgets.toolCall.actions.deny")}
                            </Button>
                          </Div>
                        </Div>
                      )
                    );
                  };

                  return (
                    <Div
                      className={cn("space-y-4", part !== "result" && "p-4")}
                      data-tool-editable={needsConfirmation}
                    >
                      {/* Show pending confirmation banner */}
                      {isWaitingForConfirmation && isPendingConfirm && (
                        <Div className="rounded-md bg-success/10 border border-success/20 p-3">
                          <Span className="text-success dark:text-success text-sm font-medium">
                            {t("widgets.toolCall.status.pendingConfirmation")}
                          </Span>
                        </Div>
                      )}

                      {/* Show pending cancellation banner */}
                      {isWaitingForConfirmation && isPendingCancel && (
                        <Div className="rounded-md bg-destructive/10 border border-destructive/20 p-3">
                          <Span className="text-destructive dark:text-destructive text-sm font-medium">
                            {t("widgets.toolCall.status.pendingCancellation")}
                          </Span>
                        </Div>
                      )}

                      {/* Show error banner when tool was declined */}
                      {isDeclined &&
                        !wasStopped &&
                        !needsUncensoredConsent &&
                        !imageRefusal && (
                          <Div className="rounded-md bg-destructive/10 border border-destructive/20 p-3">
                            <Span className="text-destructive text-sm font-medium">
                              {getErrorMessage()}
                            </Span>
                          </Div>
                        )}

                      {/* GET endpoints: use EndpointsPage so auto-fetch works.
                        The card owns the confirmation and sends it through the chat. */}
                      {needsConfirmation &&
                      isExecuteTool &&
                      (!wrappedToolName || !innerToolDefinition) ? (
                        approvalBanner(false)
                      ) : (
                        <Suspense fallback={approvalBanner(false) || null}>
                          <RootWidgetSuspenseContext.Provider
                            value={needsConfirmation && "all"}
                          >
                            <ApprovalTargetProvider
                              value={{
                                waiting: needsConfirmation,
                                block: blockApproval,
                                instanceId: targetInstanceId,
                                threadId,
                              }}
                            >
                              {approvalBanner(true)}
                              {part === "result" ? (
                                <EndpointRenderer
                                  user={user}
                                  endpoint={innerToolDefinition ?? definition}
                                  locale={locale}
                                  data={{
                                    ...argumentsForDisplay(
                                      innerToolRequest ?? toolArgs ?? {},
                                      innerToolDefinition ?? definition,
                                    ),
                                    ...(innerToolResponse ?? resultObj),
                                  }}
                                  logger={logger}
                                  platform={loadPlatform}
                                  disabled
                                  responseOnly
                                  response={{
                                    success: true,
                                    data: innerToolResponse ?? resultObj,
                                  }}
                                />
                              ) : wrappedVideoDefinition && nestedRequest ? (
                                <NavigationStackProvider>
                                  <EndpointRenderer
                                    key={wrappedVideoDefinition.path.join("/")}
                                    user={user}
                                    endpoint={wrappedVideoDefinition}
                                    locale={locale}
                                    data={asked ? card.initial : nestedRequest}
                                    logger={logger}
                                    platform={loadPlatform}
                                    disabled
                                    response={
                                      innerToolResponse
                                        ? {
                                            success: true,
                                            data: innerToolResponse,
                                          }
                                        : undefined
                                    }
                                  />
                                </NavigationStackProvider>
                              ) : isGetConfirmation && !hasPendingDecision ? (
                                <EndpointsPage
                                  logger={logger}
                                  endpoint={{ GET: previewDefinition }}
                                  locale={locale}
                                  user={user}
                                  platform={loadPlatform}
                                  endpointOptions={{
                                    read: {
                                      urlPathParams,
                                      initialState: card.initial,
                                      // Filters kept from an earlier visit are
                                      // not what this call asks for.
                                      formOptions: { persistForm: false },
                                    },
                                  }}
                                  onReadForm={setReadForm}
                                />
                              ) : (
                                /* The nested mutation only edits fields. The card submits the confirmation form. */
                                <NavigationStackProvider>
                                  <EndpointRenderer
                                    user={user}
                                    key={asked?.path.join("/")}
                                    endpoint={previewDefinition}
                                    locale={locale}
                                    data={asked ? card.initial : mergedData}
                                    logger={logger}
                                    platform={loadPlatform}
                                    disabled={
                                      !needsConfirmation || hasPendingDecision
                                    }
                                    form={
                                      needsConfirmation || isDeclined
                                        ? confirmationForm
                                        : undefined
                                    }
                                    className={
                                      needsConfirmation
                                        ? "[&_button[type=submit]]:hidden"
                                        : undefined
                                    }
                                    response={
                                      !hasError &&
                                      resultObj &&
                                      Object.keys(resultObj).length > 0
                                        ? { success: true, data: resultObj }
                                        : undefined
                                    }
                                  />
                                </NavigationStackProvider>
                              )}
                              {needsConfirmation && cardForm && (
                                <NavigationStackProvider>
                                  <UnshownValues
                                    form={
                                      hasPendingDecision
                                        ? confirmationForm
                                        : cardForm
                                    }
                                    card={card}
                                    drawn={
                                      !(wrappedVideoDefinition && nestedRequest)
                                    }
                                    endpoint={previewDefinition}
                                    locale={locale}
                                    user={user}
                                    logger={logger}
                                  />
                                </NavigationStackProvider>
                              )}
                            </ApprovalTargetProvider>
                          </RootWidgetSuspenseContext.Provider>
                        </Suspense>
                      )}
                    </Div>
                  );
                })()}
            </Div>
          </ToolCallErrorKeyContext.Provider>
        </CollapsibleContent>
      </Collapsible>
    </Div>
  );
}
