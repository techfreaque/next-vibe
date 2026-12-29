/**
 * One model request of a turn: what is sent, and what the SDK reports back
 * while it runs. Starting a request is only possible here.
 */
import type {
  GenerateTextEndEvent,
  JSONValue,
  LanguageModel,
  ModelMessage,
  ProviderMetadata,
  StepResult,
  StopCondition,
  SystemModelMessage,
  ToolSet,
} from "ai";
import { InvalidToolInputError, streamText as aiStreamText } from "ai";
import { hasSomeoneToAsk } from "next-vibe/core/execution-context";
import type { WidgetData } from "next-vibe/core/utils/json";
import { WidgetDataSchema } from "next-vibe/core/utils/json";
import { CallbackMode } from "next-vibe/execute-tool/constants";

import { chatMediaNames } from "../../../chat/storage/chat-media-names";
import { ApiProvider } from "../../../models/models";
import { type ChatModelOption } from "../../models";
import { ATTEMPT_REPLACE_HEADER } from "../../providers/openrouter/replacement-attempts";
import { withSdkImageFileParts } from "../../providers/wire/sdk-image-parts";
import { createFixtureFetch } from "../../testing/fetch-cache";
import type { RunMeter } from "../billing/run-meter";
import {
  liveExecuteToolOutput,
  toolOutputForModel,
} from "../context/tool-output";
import {
  chatReasoningEffort,
  conciseReasoningEffort,
} from "../reasoning-effort";
import { modelDispatchControls } from "../tools/execute-tool-args";
import {
  failedToolCalls,
  validationRejectedToolCalls,
} from "../tools/rejected-calls";
import type { chatSamplingParams } from "./helpers";
import {
  classifySdkOutputChunk,
  isAnswerHousekeepingCall,
  isThreadRenameCall,
} from "./helpers";
import type { ReplacedAttempts } from "./replaced-attempts";
import { stepRequestSettings } from "./replaced-attempts";
import type { StreamLoopParams, StreamLoopState } from "./state";
import type { FinishedCall } from "./step-outcome";
import { onStepFinish, type StepReport } from "./steps";
import type { TurnRoute } from "./turn-route";

type ProviderOptions = Record<string, Record<string, JSONValue>>;

/** What differs between the tool loop and the text-only answer step. */
export interface ModelRunInput {
  model: Exclude<LanguageModel, string>;
  messages: ModelMessage[];
  system: string;
  maxOutputTokens: number | undefined;
  providerOptions: ProviderOptions;
  samplingParams: ReturnType<typeof chatSamplingParams>;
  /** Steps the turn's earlier runs already took. */
  stepOffset: number;
  tools?: ToolSet;
  stopWhen?: StopCondition<ToolSet>;
  prepareStep?: () => PreparedStep;
}

export interface ModelRun {
  result: ReturnType<typeof aiStreamText>;
  /** The SDK's end event; unset while the run lives or after a cut. */
  completion: GenerateTextEndEvent | undefined;
  stepCount: number;
}

/** A finished model call whose step the SDK has not reported yet. */
export interface FinishedModelCall {
  usage: {
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
    inputTokenDetails: {
      cacheReadTokens?: number;
      cacheWriteTokens?: number;
    };
    raw?: JSONValue;
  };
  finishReason: string;
  providerMetadata: ProviderMetadata | undefined;
  responseId: string;
  text: string;
  toolCalls: readonly Pick<
    StepResult<ToolSet>["toolCalls"][number],
    "toolName" | "input"
  >[];
  files: Array<{ mediaType: string }>;
}

/** What the next step of a run sends instead of the run's own input. */
export interface PreparedStep {
  model?: LanguageModel;
  messages?: ModelMessage[];
  toolChoice?: "none";
  maxOutputTokens?: number;
  instructions?: SystemModelMessage[];
}

export function cachedSystemInstructions(
  systemPrompt: string,
): SystemModelMessage[] {
  return systemPrompt
    ? [
        {
          role: "system",
          content: systemPrompt,
          providerOptions: {
            openrouter: {
              cacheControl: { type: "ephemeral", ttl: "1h" },
            },
          },
        },
      ]
    : [];
}

/**
 * OpenRouter: an attempt whose body failed is replaced on another host
 * mid-step; NanoGPT / OpenUncensored: a busy or malformed-tool-call attempt is
 * re-sent once. Either in-band marker arrives as a `raw` part. UncensoredAI:
 * an attempt closed mid-answer is re-sent once (raw chunks also let
 * `readRawStreamResponseId` capture the SSE completion id).
 */
function replacementParamsFor({ apiProvider }: ChatModelOption): {
  includeRawChunks?: boolean;
  headers?: Record<string, string>;
} {
  return apiProvider === ApiProvider.OPENROUTER ||
    apiProvider === ApiProvider.NANO_GPT ||
    apiProvider === ApiProvider.OPENUNCENSORED ||
    apiProvider === ApiProvider.GAB_AI ||
    apiProvider === ApiProvider.UNCENSORED_AI
    ? {
        includeRawChunks: true,
        headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
      }
    : {};
}

export class ModelRuns {
  private readonly p: StreamLoopParams;

  constructor(
    private readonly loop: StreamLoopState,
    private readonly route: TurnRoute,
    private readonly meter: RunMeter,
    private readonly replacedAttempts: ReplacedAttempts,
  ) {
    this.p = loop.p;
  }

  /**
   * Every live tool result passes the same bound as history results
   * (context/tool-result-bound.ts): one huge result must not fill the
   * context for every later step of the turn. No loaded tool brings its
   * own toModelOutput today; one that does keeps it unchanged.
   */
  boundTools(loadedTools: ToolSet): ToolSet {
    const { logger, modelConfig, toolExecutionContext } = this.p;
    const mediaNames = chatMediaNames(toolExecutionContext);
    const fetchImpl = createFixtureFetch(toolExecutionContext, logger);
    return Object.fromEntries(
      Object.entries(loadedTools).map(([name, loadedTool]) => [
        name,
        loadedTool.toModelOutput
          ? loadedTool
          : {
              ...loadedTool,
              toModelOutput: async ({ output }: { output: WidgetData }) =>
                toolOutputForModel(
                  await liveExecuteToolOutput(
                    output,
                    modelConfig,
                    logger,
                    mediaNames,
                    fetchImpl,
                  ),
                  mediaNames,
                  modelConfig.contextWindow,
                ),
            },
      ]),
    );
  }

  /**
   * Build generation settings for custom media providers.
   * providerOptions must be Record<string, JSONObject> (provider-keyed
   * objects). We use the "generation" key; custom providers read
   * options.providerOptions?.["generation"].
   */
  mediaOptions(): ProviderOptions {
    const { imageSize, imageQuality, modelConfig, musicDuration } = this.p;
    const generationSettings: Record<string, string> = {};
    if (imageSize) {
      generationSettings["imageSize"] = imageSize;
    }
    if (imageQuality) {
      generationSettings["imageQuality"] = imageQuality;
    }
    if (musicDuration) {
      generationSettings["musicDuration"] = musicDuration;
    }
    const hasGenerationSettings = Object.keys(generationSettings).length > 0;

    const mediaOptions: ProviderOptions = {};
    if (hasGenerationSettings) {
      mediaOptions["generation"] = generationSettings;
    }
    if (modelConfig.outputs?.includes("image")) {
      mediaOptions["openrouter"] = {
        modalities: ["text", "image"] as JSONValue,
      };
    }
    return mediaOptions;
  }

  /** The media options plus the reasoning effort the route is asked for. */
  withReasoning(
    mediaOptions: ProviderOptions,
    route: ChatModelOption,
    maxOutputTokens: number | undefined,
  ): ProviderOptions {
    const merged = { ...mediaOptions };
    const { toolExecutionContext } = this.p;
    const reasoning = toolExecutionContext.conciseThinking
      ? conciseReasoningEffort(route)
      : chatReasoningEffort(route, {
          maxOutputTokens,
          interactive: hasSomeoneToAsk(toolExecutionContext),
          chosen: this.p.reasoningEffort,
        });
    for (const [provider, options] of Object.entries(
      reasoning?.providerOptions ?? {},
    )) {
      merged[provider] = { ...merged[provider], ...options };
    }
    return merged;
  }

  /**
   * The one way this harness starts a model run: the tool loop and the
   * text-only answer step differ in their input only. Timing, receipts and
   * step accounting hang on it here, with or without tools.
   */
  start(input: ModelRunInput): ModelRun {
    const { ctx, streamAbortController } = this.p;
    const { messages, tools, providerOptions, maxOutputTokens } = input;
    const run: Omit<ModelRun, "result"> = {
      completion: undefined,
      stepCount: 0,
    };
    const result = aiStreamText({
      model: input.model,
      messages: withSdkImageFileParts(messages),
      onStepStart: ({ stepNumber }): void => {
        this.finishedCall = null;
        this.route.stepStarted();
        this.p.timing?.startStep(input.stepOffset + stepNumber);
      },
      onChunk: ({ chunk }): void => {
        this.replacedAttempts.observe(chunk);
        const isToolOutput = classifySdkOutputChunk(chunk);
        if (isToolOutput !== null) {
          this.p.timing?.recordSdkOutput(isToolOutput);
        }
      },
      onLanguageModelCallStart: (request): void => {
        this.p.timing?.recordStepRequest(
          stepRequestSettings(request, providerOptions),
        );
      },
      onLanguageModelCallEnd: ({
        content,
        finishReason,
        usage,
        responseId,
        providerMetadata,
      }): Promise<void> | undefined => {
        // Explicit fields: the SDK's usage is read now, before tools run.
        this.noteFinishedCall({
          usage: {
            inputTokens: usage.inputTokens,
            outputTokens: usage.outputTokens,
            totalTokens: usage.totalTokens,
            inputTokenDetails: {
              cacheReadTokens: usage.inputTokenDetails.cacheReadTokens,
              cacheWriteTokens: usage.inputTokenDetails.cacheWriteTokens,
            },
            raw: usage.raw,
          },
          finishReason,
          providerMetadata,
          responseId,
          text: content
            .map((part) => (part.type === "text" ? part.text : ""))
            .join(""),
          toolCalls: content.filter((part) => part.type === "tool-call"),
          files: content.flatMap((part) =>
            part.type === "file" ? [{ mediaType: part.file.mediaType }] : [],
          ),
        });
        if (
          !tools ||
          (finishReason !== "stop" && finishReason !== "tool-calls") ||
          !content.some(
            (part) =>
              part.type === "tool-call" &&
              !part.invalid &&
              Object.hasOwn(tools, part.toolName),
          )
        ) {
          return undefined;
        }
        // The SDK awaits this before executing tools, independent of how far
        // the stream consumer got with persisting tool-call messages.
        const outputChars = content.reduce((length, part) => {
          switch (part.type) {
            case "text":
            case "reasoning":
              return length + part.text.length;
            case "tool-call":
              return length + (JSON.stringify(part.input)?.length ?? 0);
            default:
              return length;
          }
        }, 0);
        return this.meter.holds.toolPhaseStarted({
          inputTokens: usage.inputTokens,
          outputTokens: usage.outputTokens,
          outputChars,
        });
      },
      onStepEnd: async (stepResult): Promise<void> => {
        const { performance: step, stepNumber } = stepResult;
        this.p.timing?.sdkStepEnded(
          input.stepOffset + stepNumber,
          step.stepTimeMs,
          step.responseTimeMs,
          step.toolExecutionMs,
          {
            toolCalls: stepResult.toolCalls,
            content: stepResult.content,
            providerCompletion: {
              finishReason: stepResult.finishReason,
              outputTokens: stepResult.usage.outputTokens,
              reasoningTokens:
                stepResult.usage.outputTokenDetails.reasoningTokens,
              hasText:
                this.replacedAttempts.keptText(stepResult.text).trim() !== "",
              firstOutputMs:
                step.timeToFirstOutputMs === undefined
                  ? undefined
                  : Math.round(step.timeToFirstOutputMs),
              longestOutputGapMs:
                step.timeBetweenOutputChunksMs === undefined
                  ? undefined
                  : Math.round(step.timeBetweenOutputChunksMs.max),
            },
          },
        );
        run.stepCount = stepNumber + 1;
        // Read here (SDK-typed) so steps.ts stays free of the SDK's
        // untyped tool input: what each call of this step was and whether
        // it asked endLoop (rule in end-loop.ts).
        const rejected = validationRejectedToolCalls(stepResult);
        const failed = failedToolCalls(stepResult);
        if (stepNumber > 0) {
          ctx.sdkEndLoop.finishStep();
        }
        let onlyRenameCalls = stepResult.toolCalls.length > 0;
        let onlyHousekeepingCalls = onlyRenameCalls;
        const toolNames: string[] = [];
        const completedCalls = new Set(
          stepResult.toolResults.map((toolResult) => toolResult.toolCallId),
        );
        const finishedCalls: Pick<FinishedCall, "succeeded">[] = [];
        for (const call of stepResult.toolCalls) {
          const controls = modelDispatchControls(
            call.toolName,
            WidgetDataSchema.safeParse(call.input).data,
          );
          toolNames.push(controls.wrappedToolName ?? call.toolName);
          const rename = isThreadRenameCall(
            call.toolName,
            controls.wrappedToolName,
          );
          onlyRenameCalls &&= rename;
          onlyHousekeepingCalls &&= isAnswerHousekeepingCall(
            call.toolName,
            controls.wrappedToolName,
          );
          ctx.sdkEndLoop.recordCall(
            call.toolCallId,
            call.toolName,
            controls.wrappedToolName,
          );
          if (controls.callbackMode === CallbackMode.END_LOOP) {
            ctx.sdkEndLoop.requestEndLoop(call.toolCallId);
          }
          const rejectedCall =
            rejected.has(call.toolCallId) ||
            InvalidToolInputError.isInstance(call.error);
          const failedCall = failed.has(call.toolCallId);
          if (rejectedCall) {
            ctx.sdkEndLoop.rejectCall(call.toolCallId);
          } else if (failedCall) {
            ctx.sdkEndLoop.failCall(call.toolCallId);
          }
          if (
            rejectedCall ||
            failedCall ||
            completedCalls.has(call.toolCallId)
          ) {
            finishedCalls.push({
              succeeded: !rejectedCall && !failedCall,
            });
          }
        }
        // Explicit fields, never a spread: the SDK's step result is a
        // class whose usage/text/files are prototype getters.
        await this.reportStep({
          usage: stepResult.usage,
          finishReason: stepResult.finishReason,
          providerMetadata: stepResult.providerMetadata,
          response: stepResult.response,
          files: stepResult.files,
          text: this.replacedAttempts.keptText(stepResult.text),
          providerTextPresent: stepResult.text.length > 0,
          toolResultsInPrompt:
            stepNumber === 0 && messages.at(-1)?.role === "tool",
          toolCallCount: stepResult.toolCalls.length,
          toolNames,
          finishedCalls:
            finishedCalls.length === stepResult.toolCalls.length
              ? finishedCalls
              : undefined,
          onlyRenameCalls,
          onlyHousekeepingCalls,
        });
      },
      onEnd: (event): void => {
        run.completion = event;
      },
      ...replacementParamsFor(this.p.modelConfig),
      ...input.samplingParams,
      ...(maxOutputTokens !== undefined ? { maxOutputTokens } : {}),
      abortSignal: streamAbortController.signal,
      system: input.system ? cachedSystemInstructions(input.system) : undefined,
      allowSystemInMessages: true,
      ...(Object.keys(providerOptions).length > 0 ? { providerOptions } : {}),
      ...(tools
        ? {
            tools,
            stopWhen: input.stopWhen,
            prepareStep: input.prepareStep,
          }
        : {}),
    });
    return Object.assign(run, { result });
  }

  private reportStep(stepResult: StepReport): void | Promise<void> {
    // The step is reported (billed or counted empty): no finished call waits.
    this.finishedCall = null;
    this.p.onModelStepUsage?.(stepResult, this.p.ctx.stepPricingStartedAt);
    return onStepFinish(this.loop, stepResult);
  }

  /**
   * The model call of the step in flight finished (usage known) and its
   * tools were running: the SDK reports the step only after the tools, so a
   * stop in between left a fully generated request off the debit.
   */
  private finishedCall: FinishedModelCall | null = null;

  /** The step in flight's model call finished; its tools run next. */
  noteFinishedCall(call: FinishedModelCall): void {
    this.finishedCall = call;
  }

  settleFinishedCall(): boolean {
    const call = this.finishedCall;
    if (call === null || this.meter.measured()) {
      return false;
    }
    this.finishedCall = null;
    const onlyRenameCalls =
      call.toolCalls.length > 0 &&
      call.toolCalls.every(({ toolName, input }) =>
        isThreadRenameCall(
          toolName,
          modelDispatchControls(
            toolName,
            WidgetDataSchema.safeParse(input).data,
          ).wrappedToolName,
        ),
      );
    // Its output is billed from the real usage below, not as a cut-off step.
    this.p.ctx.stepStreamedOutputChars = 0;
    const requestId = this.p.ctx.activeProviderRequestId;
    this.p.logger.info(
      "[AI Stream] Turn ended while the step's tools ran - settling its finished model call",
      {
        model: this.p.modelConfig.id,
        apiProvider: this.p.modelConfig.apiProvider,
        finishReason: call.finishReason,
        inputTokens: call.usage.inputTokens ?? null,
        outputTokens: call.usage.outputTokens ?? null,
        toolCallCount: call.toolCalls.length,
      },
    );
    // Pending tool results cannot classify this step as rejected.
    void this.reportStep({
      usage: call.usage,
      finishReason: call.finishReason,
      providerMetadata: call.providerMetadata,
      response: {
        id: call.responseId,
        ...(requestId ? { headers: { "x-generation-id": requestId } } : {}),
      },
      files: call.files,
      text: this.replacedAttempts.keptText(call.text),
      providerTextPresent: call.text.length > 0,
      toolCallCount: call.toolCalls.length,
      onlyRenameCalls,
      onlyHousekeepingCalls: onlyRenameCalls,
    });
    return true;
  }
}
