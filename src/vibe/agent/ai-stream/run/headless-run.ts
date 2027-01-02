/**
 * One agent turn from start to answer, for ai-run, scheduled tasks and tools:
 * what a run needs around the turn itself. The turn is an ordinary chat turn.
 */

import "server-only";

import type {
  CountryLanguage,
  Languages,
} from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  fail,
  failInline,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { CallbackMode } from "next-vibe/execute-tool/constants";
import { WakeUpWatch } from "next-vibe/execute-tool/repository/background-calls";
import { runEndpointByName } from "next-vibe/execute-tool/repository/run-endpoint-by-name";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { isHumanActionRequiredFailure } from "next-vibe/tasks/watchdog/policy";
import { RunningTaskRegistry } from "next-vibe/tasks/watchdog/registry";

import type { ToolExecutionContext } from "../../../core/execution-context";
import {
  DefaultFolderId,
  isReadInPublic,
  makeHeadlessContext,
} from "../../../core/execution-context";
import { chatHasCortex } from "../../chat/config";
import { ChatMessageRole } from "../../chat/enum";
import { ensureStandardFolder } from "../../chat/folders/standard";
import { requirePublicFolderConsent } from "../../chat/permissions/public-access";
import { chatMediaNames } from "../../chat/storage/chat-media-names";
import { SkillsRepository } from "../../skills/repository";
import { isDirectOwnerInteractive } from "../../usage-policy/classification";
import {
  formatNoEligibleNativeModelMessage,
  resolveAutoNativeModelDetailed,
} from "../providers/native-agent/native-auto-model";
import {
  projectFolderOf,
  resolveTurnRunOptions,
} from "../providers/native-agent/options/resolve";
import type { NativeRunOptions } from "../providers/native-agent/options/schema";
import { AiStreamRepository } from "../repository";
import { resolveModelSkill } from "../repository/model-choice/modality-resolver";
import { isGuestDirectBackgroundRun } from "../repository/request-access";
import { filesOfRun, newestMessage } from "../repository/run-files";
import { shapeRunResult, withFollowUpTurns } from "../repository/run-result";
import { AbortReason, isStreamAbort } from "../repository/run-state/constants";
import type { HeadlessPreCall } from "../repository/setup/headless-intake-phase";
import type { HeadlessAiStreamResult } from "../repository/setup/setup";
import type { AiStreamPostRequestOutput } from "../stream/definition";
import type { AiStreamT } from "../stream/i18n";
import { headlessPlacement } from "./child-placement";
import {
  hasAiRunModelSource,
  isValidAgentName,
  mayUseNamedAiRunSession,
} from "./constants";
import type {
  AiStreamRunPostRequestOutput,
  AiStreamRunPostResponseOutput,
} from "./definition";
import {
  type NamedThread,
  openNamedThread,
  readNamedThread,
} from "./names/repository";
import { resolveRunFavorite } from "./run-favorite";

/** Languages whose texts this process has loaded for scheduled runs. */
const warmedScheduledLanguages = new Set<Languages>();

/**
 * Execute a single pre-call and return its result.
 * Args are passed as flat merged data — execute-tool auto-splits
 * urlPathParams from data using the endpoint's requestUrlPathParamsSchema.
 */
async function executePreCall(
  routeId: string,
  mergedArgs: Record<string, WidgetData>,
  user: JwtPayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
  toolExecutionContext: ToolExecutionContext,
): Promise<
  ResponseType<{
    routeId: string;
    args: Record<string, WidgetData>;
    data: WidgetData;
  }>
> {
  logger.debug("[AiStreamRun] Executing pre-call", { routeId });

  const result = await runEndpointByName({
    toolName: routeId,
    input: mergedArgs,
    callbackMode: CallbackMode.WAIT,
    user,
    locale,
    logger,
    toolExecutionContext,
    platform: Platform.AI,
  });

  if (!result.success) {
    return fail({
      message:
        result.message ?? "app.api.agent.ai-stream.run.errors.preCallFailed",
      // A refusal only a human can lift keeps its type: the run stops on it
      // (run() below) and the scheduler disables the task once.
      errorType: isHumanActionRequiredFailure(result.errorType.errorKey)
        ? result.errorType
        : ErrorResponseTypes.INTERNAL_ERROR,
    });
  }

  // runInProcess wraps inline WAIT results as { result: actualData }.
  // Unwrap so callers get the endpoint's raw output, not the execute-tool wrapper.
  const rawData = result.data;
  const unwrapped =
    rawData !== null &&
    typeof rawData === "object" &&
    !Array.isArray(rawData) &&
    "result" in rawData
      ? rawData.result
      : rawData;
  return success({
    routeId,
    args: mergedArgs,
    data: unwrapped,
  });
}

export class HeadlessRun {
  /**
   * Run the pre-calls, settle folder, name and favorite, give the agent the
   * soul of the companion that called it, then wait for its turn. The model is
   * resolved once, here.
   */
  static async runAndWait({
    data,
    locale,
    logger,
    user,
    t: aiStreamT,
    toolExecutionContext,
    nativeOptions,
    namedThread,
    useSubAgentFavoriteOverride = true,
  }: {
    data: AiStreamRunPostRequestOutput;
    locale: CountryLanguage;
    logger: EndpointLogger;
    user: JwtPayloadType;
    t: AiStreamT;
    toolExecutionContext: ToolExecutionContext;
    /** Folder, access and effort this run asks for on the owner's subscription. */
    nativeOptions?: NativeRunOptions;
    /** A null value means intake already checked the name. */
    namedThread?: NamedThread | null;
    useSubAgentFavoriteOverride?: boolean;
  }): Promise<ResponseType<AiStreamRunPostResponseOutput>> {
    // Generic dispatch regenerates a role-filtered schema. Validate its output
    // before any pre-call can execute, including on direct repository calls.
    if (!hasAiRunModelSource(data)) {
      logger.warn("[AiStreamRun] Missing model, favorite or skill", {
        preCallCount: data.preCalls?.length ?? 0,
        hasParentToolCall: Boolean(toolExecutionContext.callerToolCallId),
        isCron: Boolean(toolExecutionContext.cronTaskId),
        isPublic: user.isPublic,
      });
      return fail({
        message: aiStreamT("headless.errors.missingModelOrSkill"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const prompt = data.prompt;
    const subAgentDepth = toolExecutionContext.subAgentDepth ?? 0;
    const runPreCalls = data.preCalls;
    const extraInstructions = data.instructions;
    const excludeMemories = data.excludeMemories ?? false;
    const favoriteIdOverride = data.favoriteId;
    const maxToolCalls = data.maxTurns;
    const parentAbortSignal = toolExecutionContext.abortSignal;
    const onThreadCreated = toolExecutionContext.emitPartialToolResult
      ? async (subThreadId: string): Promise<void> => {
          await toolExecutionContext.emitPartialToolResult!({
            threadId: subThreadId,
          });
        }
      : undefined;
    // The calling companion's skill (for companion-soul inheritance) rides the
    // stream context of the invoking turn.
    const callerSkillId = toolExecutionContext.skillId;

    // Background-task preflight: a run that starts over its budget cap (or
    // inside an already-tripped task) never opens a stream.
    if (toolExecutionContext.cronTaskId) {
      const { TaskGuard } = await import("next-vibe/tasks/watchdog/guard");
      const verdict = await TaskGuard.check(
        toolExecutionContext.cronTaskId,
        logger,
      );
      if (!verdict.ok) {
        return failInline({
          message: verdict.reason,
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        });
      }
      const language = getLanguageFromLocale(locale);
      if (language !== "en" && !warmedScheduledLanguages.has(language)) {
        await new Promise<void>((resolve) => {
          setImmediate(resolve);
        });
        if (!warmedScheduledLanguages.has(language)) {
          // A first scheduled run can load a cold locale synchronously.
          // Separate that work from the first stream's DB and prompt setup.
          const end = RunningTaskRegistry.beginPhase(
            `ai-run:stream-translations:${language}`,
          );
          try {
            aiStreamT("run.post.title");
            warmedScheduledLanguages.add(language);
          } finally {
            end();
          }
          await new Promise<void>((resolve) => {
            setImmediate(resolve);
          });
        }
      }
    }

    // Guests persist a run in BACKGROUND (cron) only as the sub-agent of their
    // own chat turn (an AI tool call) or a task run. A direct guest call
    // (HTTP, MCP, CLI, execute-tool from outside a stream) would otherwise
    // store arbitrary cron threads with injected pre-calls (prober 2026-11-29).
    // Checked before any pre-call runs.
    if (
      isGuestDirectBackgroundRun({
        isPublic: user.isPublic,
        rootFolderId: data.rootFolderId ?? DefaultFolderId.BACKGROUND,
        callerToolCallId: toolExecutionContext.callerToolCallId,
        cronTaskId: toolExecutionContext.cronTaskId,
      })
    ) {
      logger.warn(
        "[AiStreamRun] Guest direct run into the background root refused",
        {
          preCallCount: data.preCalls?.length ?? 0,
          leadId: user.leadId,
        },
      );
      return fail({
        message: aiStreamT("route.errors.authenticationRequired"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    try {
      if (
        (data.fresh && !data.name) ||
        (data.name &&
          (!isValidAgentName(data.name) ||
            data.appendThreadId ||
            data.subFolderId ||
            (data.rootFolderId &&
              data.rootFolderId !== DefaultFolderId.BACKGROUND)))
      ) {
        return fail({
          message: aiStreamT("errors.invalidRequest"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (
        data.name &&
        !mayUseNamedAiRunSession(user.isPublic, toolExecutionContext)
      ) {
        return fail({
          message: aiStreamT("route.errors.authenticationRequired"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const saved =
        namedThread === undefined && data.name && !user.isPublic
          ? await readNamedThread(user.id, data.name)
          : namedThread;
      if (
        !data.model &&
        !data.favoriteId?.trim() &&
        !data.skill?.trim() &&
        !saved?.defaultModel
      ) {
        return fail({
          message: aiStreamT("headless.errors.missingModelOrSkill"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const placement = headlessPlacement({
        root: data.rootFolderId ?? DefaultFolderId.BACKGROUND,
        subFolderId: data.subFolderId,
        appendThreadId: data.appendThreadId,
        parentRoot: toolExecutionContext.rootFolderId,
        parentTool: Boolean(
          toolExecutionContext.callerToolCallId &&
          toolExecutionContext.threadId,
        ),
        scheduled: Boolean(toolExecutionContext.cronTaskId),
      });
      const rootFolderId =
        !data.fresh && saved && placement.root !== DefaultFolderId.INCOGNITO
          ? saved.rootFolderId
          : placement.root;

      let runModel =
        data.model ??
        (data.favoriteId || data.skill
          ? undefined
          : (saved?.defaultModel ?? undefined));
      if (runModel === "auto") {
        const label = aiStreamT("run.post.fields.model.auto");
        if (user.isPublic || !user.roles.includes(UserPermissionRole.ADMIN)) {
          return fail({
            message: aiStreamT("route.errors.modelAdminOnly", { model: label }),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        if (
          rootFolderId === DefaultFolderId.INCOGNITO ||
          toolExecutionContext.remoteOriginInstanceId ||
          toolExecutionContext.remoteHttpDispatch ||
          toolExecutionContext.relayReceiver
        ) {
          return fail({
            message: aiStreamT("route.errors.nativeAgentLocalOnly", {
              model: label,
            }),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const selected = await resolveAutoNativeModelDetailed(
          parentAbortSignal,
          {
            ownerInteractive: isDirectOwnerInteractive({
              user,
              rootFolderId,
              toolExecutionContext,
            }),
          },
        );
        if (!selected.success) {
          return selected;
        }
        if (!selected.data.selectedModel) {
          return fail({
            message: formatNoEligibleNativeModelMessage(selected.data, locale),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
        }
        runModel = selected.data.selectedModel;
      }

      const publicAccess = await requirePublicFolderConsent(
        rootFolderId,
        user,
        logger,
        locale,
      );
      if (!publicAccess.success) {
        return publicAccess;
      }

      // incognito rootFolder → no persistence; existing thread → append; else new.
      const isIncognito = rootFolderId === DefaultFolderId.INCOGNITO;

      // ── Sub-agent favorite override ──────────────────────────────────────
      // When invoked from within an active stream, the invoking favorite
      // (favoriteIdOverride) may carry a subAgentFavoriteId. If so, the
      // sub-agent inherits THAT favorite's full config instead of the parent's.
      // null = task isolation (default); set = power-user override.
      const {
        favoriteId: effectiveFavoriteId,
        config: overrideFavoriteConfig,
      } = useSubAgentFavoriteOverride
        ? await resolveRunFavorite({
            favoriteId: favoriteIdOverride,
            skill: data.skill,
            userId: user.isPublic ? undefined : user.id,
          })
        : { favoriteId: favoriteIdOverride, config: null };

      // ── Companion soul injection ─────────────────────────────────────────
      // When the calling companion (toolExecutionContext.skillId) has a companionPrompt
      // set, prepend it to instructions so the sub-agent inherits the soul.
      let effectiveInstructions = extraInstructions;
      if (callerSkillId) {
        const companionPrompt =
          await SkillsRepository.getCompanionPrompt(callerSkillId);
        if (companionPrompt) {
          effectiveInstructions = effectiveInstructions
            ? `${companionPrompt}\n\n${effectiveInstructions}`
            : companionPrompt;
        }
      }

      // ── Step 1: Resolve model/skill (the ONE resolution) + build request ──
      // ai-run supplies EXACTLY ONE model source, in precedence order:
      // explicit model (source-1, skill as label) → favorite → skill variant.
      // The sub-agent override favoriteConfig rides as downstream context.
      const runFavoriteId = runModel ? undefined : effectiveFavoriteId;
      const runSkill = runModel
        ? data.skill || saved?.defaultSkill || undefined // source-1 skill label
        : runFavoriteId
          ? undefined // favorite carries its own skill
          : data.skill || undefined; // source-3 skill variant
      const resolvedForRun = await resolveModelSkill({
        model: runModel,
        skill: runSkill,
        favoriteConfig: overrideFavoriteConfig,
        favoriteId: runFavoriteId,
        user,
        locale,
        logger,
        t: aiStreamT,
        modelCaller: Boolean(toolExecutionContext.callerToolCallId),
      });
      if (!resolvedForRun.success) {
        return resolvedForRun;
      }

      // ── Step 2: Execute pre-calls sequentially ──────────────────────────
      const preCallResults: Array<{
        routeId: string;
        args: Record<string, WidgetData>;
        success: boolean;
        data?: WidgetData;
        error?: string;
        executionTimeMs?: number;
      }> = [];

      if (runPreCalls && runPreCalls.length > 0) {
        const { model, skill, favoriteConfig } = resolvedForRun.data;
        const runOptions = await resolveTurnRunOptions({
          model,
          slot: {
            user,
            favoriteIdOverride: effectiveFavoriteId,
            clientFavorite: favoriteConfig,
            threadId:
              data.appendThreadId ?? (data.fresh ? undefined : saved?.id),
            isIncognito,
            hasHistory: false,
            interactive: false,
            skill,
            model,
            logger,
          },
          isRelayed: Boolean(toolExecutionContext.relayReceiver),
          rootFolderId,
          parentThreadId: toolExecutionContext.threadId,
          runOptions: nativeOptions,
          locale,
        });
        if (!runOptions.success) {
          return runOptions;
        }
        // Pre-calls run in the run's own folder at the parent's sub-agent depth
        // (makeHeadlessContext defaults to BACKGROUND/depth-0; override both).
        const preCallContext: ToolExecutionContext = {
          ...makeHeadlessContext(
            parentAbortSignal,
            undefined,
            toolExecutionContext.timezone,
          ),
          rootFolderId,
          // A tool reads the run's own model picks from these, like in a turn.
          favoriteId: effectiveFavoriteId,
          skillId: skill,
          // Their tool list is for the model, and whoever starts the run
          // names its pre-calls.
          namedPreCalls: runPreCalls.map(({ routeId }) => routeId),
          memoryDisabled: !chatHasCortex(toolExecutionContext),
          // The caller reads what they return, and so does everybody there.
          startedInPublic: isReadInPublic(toolExecutionContext),
          projectFolder: projectFolderOf(runOptions.data),
          headless: undefined,
          subAgentDepth,
          isRevival: false,
          fixtureScopeId: toolExecutionContext.fixtureScopeId,
          allowedUnwatched: toolExecutionContext.allowedUnwatched,
        };
        for (const call of runPreCalls) {
          if (parentAbortSignal.aborted) {
            break;
          }
          const startTime = Date.now();
          const result = await executePreCall(
            call.routeId,
            call.args,
            user,
            locale,
            logger,
            preCallContext,
          );
          if (
            !result.success &&
            isHumanActionRequiredFailure(result.errorType.errorKey)
          ) {
            // The run cannot do its job until a human acts (consent, public
            // rules). Prod 2026-12-18 forum-host: the model got the refusal as
            // a pre-call result, tried tools it was not allowed and ran into
            // the 32 min watchdog.
            logger.info(OperationalOutcome.HEADLESS_RUN_NEEDS_HUMAN, {
              routeId: call.routeId,
              errorKey: result.errorType.errorKey,
            });
            return result;
          }
          preCallResults.push({
            routeId: result.success ? result.data.routeId : call.routeId,
            args: result.success ? result.data.args : call.args,
            success: result.success,
            data: result.success ? result.data.data : undefined,
            error: result.success ? undefined : result.message,
            executionTimeMs: Date.now() - startTime,
          });
        }
      }

      if (parentAbortSignal.aborted) {
        const reason =
          parentAbortSignal.reason instanceof Error
            ? parentAbortSignal.reason
            : null;
        const taskLimit =
          reason instanceof Error &&
          isStreamAbort(reason) &&
          reason.reason === AbortReason.TASK_WATCHDOG;
        return fail({
          message: aiStreamT(
            taskLimit ? "info.taskWatchdog" : "errors.userDeclinedTool",
          ),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      logger.debug("[AiStreamRun] Running headless stream", {
        model: data.model,
        promptLength: prompt.length,
        preCallCount: preCallResults.length,
      });

      // Map to HeadlessPreCall format for proper tool message injection.
      const headlessPreCalls: HeadlessPreCall[] = preCallResults.map(
        (r): HeadlessPreCall => ({
          routeId: r.routeId,
          args: r.args,
          result: r.data ?? null,
          success: r.success,
          error: r.error,
          executionTimeMs: r.executionTimeMs,
        }),
      );

      const named =
        data.name && !user.isPublic && !isIncognito
          ? await openNamedThread({
              name: data.name,
              fresh: data.fresh === true,
              title: data.taskTitle ?? data.name,
              model: resolvedForRun.data.model,
              skill: resolvedForRun.data.skill,
              parentThreadId: toolExecutionContext.threadId,
              user,
              logger,
              locale,
            })
          : undefined;
      const headlessThreadMode: "none" | "new" | "append" = isIncognito
        ? "none"
        : data.appendThreadId || (named && !named.isNew)
          ? "append"
          : "new";
      const standardFolder =
        placement.useSubagentsFolder && !named && !user.isPublic
          ? await ensureStandardFolder(user.id, "subagents", {
              user,
              locale,
              logger,
            })
          : undefined;
      const syntheticData: AiStreamPostRequestOutput = {
        operation: "send",
        rootFolderId:
          named?.thread.rootFolderId ??
          standardFolder?.rootFolderId ??
          rootFolderId,
        subFolderId: named
          ? named.thread.folderId
          : (standardFolder?.id ?? data.subFolderId ?? null),
        threadId:
          named?.thread.id ?? data.appendThreadId ?? crypto.randomUUID(),
        userMessageId: null,
        parentMessageId: null,
        content: prompt,
        role: ChatMessageRole.USER,
        model: resolvedForRun.data.model,
        skill: resolvedForRun.data.skill,
        favoriteConfig: resolvedForRun.data.favoriteConfig,
        toolConfirmations: null,
        messageHistory: [],
        voiceMode: { enabled: false },
        audioInput: { file: null },
        resumeToken: null,
        // Inherited from the calling stream's context (originally the frontend).
        timezone: toolExecutionContext.timezone,
        attachments: isIncognito
          ? (chatMediaNames(toolExecutionContext)?.inlineHandoff(
              [prompt, effectiveInstructions].filter(Boolean).join("\n"),
            ) ?? null)
          : null,
        executionContext: { mode: "local" as const },
      };

      const requestAvailableTools = data.availableTools ?? null;
      const requestPinnedTools = data.pinnedTools ?? null;
      // availableTools: [] with no pinnedTools = a text-only run (e.g. a writer
      // drafting a post): no tool schemas reach the model, so it cannot spend
      // its turn on housekeeping like rename-thread instead of the answer.
      const isTextOnlyRun =
        requestAvailableTools !== null &&
        requestAvailableTools.length === 0 &&
        (requestPinnedTools === null || requestPinnedTools.length === 0);

      // The caller reads one result, so it is the answer after the calls this
      // run left open with wakeUp, not the turn that only started them.
      const before =
        headlessThreadMode === "append"
          ? await newestMessage(syntheticData.threadId)
          : null;
      const wakeUps = new WakeUpWatch(syntheticData.threadId);
      let headlessResult: HeadlessAiStreamResult;
      try {
        const streamResult = await AiStreamRepository.createAiStream({
          data: syntheticData,
          inboundRemoteLoad: Boolean(
            toolExecutionContext.remoteHttpDispatch ||
            toolExecutionContext.remoteOriginInstanceId ||
            toolExecutionContext.relayReceiver,
          ),
          locale,
          logger,
          user,
          request: undefined,
          t: aiStreamT,
          awaitResult: true,
          headlessIntake: {
            threadTitle: data.taskTitle,
            preCalls:
              headlessPreCalls.length > 0 ? headlessPreCalls : undefined,
            operationOverride: "send",
          },
          isRevival: false,
          extraInstructions: effectiveInstructions,
          excludeMemories,
          memoryDisabled: !chatHasCortex(toolExecutionContext),
          memoryLimit: toolExecutionContext.memoryLimit,
          favoriteIdOverride: effectiveFavoriteId,
          subAgentDepth: subAgentDepth + 1,
          onThreadCreated,
          parentAbortSignal,
          onBudgetSettled: (credits) => {
            // Within a turn the helper counts itself (turnSpend).
            if (!toolExecutionContext.turnSpend) {
              toolExecutionContext.ownerUsageRun?.addBudgetCredits(credits);
            }
          },
          turnSpend: toolExecutionContext.turnSpend,
          nativeOptions,
          maxToolCalls,
          allowedUnwatched: toolExecutionContext.allowedUnwatched,
          availableToolsOverride: requestAvailableTools,
          pinnedToolsOverride: requestPinnedTools,
          toolsOverride: isTextOnlyRun ? {} : undefined,
          // Sub-agent child: link to the spawning thread for provenance + fixture
          // root walk. The `data.appendThreadId ?? random` id above stays the
          // child's own identity.
          parentThreadId: toolExecutionContext.threadId,
          fixtureScopeId: toolExecutionContext.fixtureScopeId,
          cronTaskId: toolExecutionContext.cronTaskId,
          enclosingCall: toolExecutionContext.enclosingCall,
          conciseThinking: toolExecutionContext.conciseThinking,
        });

        if (!streamResult.success) {
          return streamResult;
        }
        const answered = await wakeUps.answered(parentAbortSignal);
        headlessResult =
          answered || wakeUps.followUps.length > 0
            ? await withFollowUpTurns(
                streamResult.data,
                wakeUps.followUps,
                syntheticData.threadId,
              )
            : streamResult.data;
      } finally {
        wakeUps.close();
      }

      return shapeRunResult({
        t: aiStreamT,
        headlessResult,
        isIncognito,
        headlessThreadMode,
        preCallResults,
        files: isIncognito
          ? undefined
          : await filesOfRun({
              threadId: syntheticData.threadId,
              after: before,
              user,
              locale,
            }),
        logger,
      });
    } catch (error) {
      const msg = parseError(error).message;
      logger.error("[AiStreamRun] Failed", { error: msg });
      return fail({
        message: aiStreamT("errors.unexpectedError", { error: msg }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
