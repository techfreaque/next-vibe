/** Runs native CLI turns as one streaming SDK step with a persisted checkpoint. */
import "server-only";

import type {
  LanguageModelV4,
  LanguageModelV4CallOptions,
  LanguageModelV4Content,
  LanguageModelV4GenerateResult,
  LanguageModelV4StreamPart,
  LanguageModelV4StreamResult,
} from "@ai-sdk/provider";
import { trackBackgroundWork } from "next-vibe/core/utils/background-work";
import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import { LocalStreamRuns } from "../../repository/run-state/local-stream-runs";
import { withPartsFixture } from "../../testing/claude-code-fixture-store";
import { logProviderRequest } from "../wire/debug-file-logger";
import { AntigravityResumeMismatchError } from "./antigravity/run";
import {
  type NativeRunMeterPort,
  nativeTurnCostEvent,
} from "./billing/native-run-meter";
import { claudeAccountDir, MAIN_CLAUDE_ACCOUNT } from "./claude/accounts";
import { StructuredRun } from "./claude/structured-run";
import {
  appendClaudeHistory,
  claudeTranscriptCursor,
  claudeTranscriptMatches,
} from "./claude-session";
import { createNativeCliRunner } from "./cli-runners";
import { CodexResumeMismatchError } from "./codex/run";
import type { NativeEvent } from "./native-events";
import { isAvailableOpenCodeRoute } from "./open-code/catalog";
import { prepareClaudeNativeLaunch } from "./options/claude";
import type { ResolvedNativeRunPolicy } from "./options/policy";
import { NativePartsMapper } from "./parts-mapper";
import { missingProjectRules } from "./project-rules";
import { pickClaudeAccount } from "./quota/repository";
import type { RunResult } from "./runtime/types";
import { nativePromptTurns, type SeedAttachment } from "./seed-transcript";
import type { NativeTurnSession } from "./session";
import {
  buildNativeHistory,
  type NativeHistoryTurn,
  nativeSystemPrompt,
  nativeTurnContext,
} from "./structured-history";
import { claudeNativeArgs } from "./supervision/claude-args";
import {
  controlNativeWorker,
  followNativeWorker,
  type NativeWorkerTarget,
  openNativeWorkerJournal,
  startNativeWorker,
} from "./supervision/client";
import type { NativeLaunch } from "./supervision/protocol";
import { type RunToolGateway, startRunToolGateway } from "./tool-gateway";
import { NATIVE_CLIS, type NativeCli } from "./tool-name";
import {
  createRunDirs,
  removeRunDir,
  saveAttachment,
  writeRunFile,
} from "./workspace";

/** What the loop knows about this run that the CLI needs. Bound at provider creation in setup. */
export interface NativeRunContext {
  meter?: NativeRunMeterPort | null | undefined;
  session?: NativeTurnSession | undefined;
  repository?: string | undefined;
  policy?: ResolvedNativeRunPolicy | undefined;
  /** Root of thread workspaces and run folders. */
  workspaceRoot: string;
}

export interface NativeAgentOptions {
  /** CLI binary; tests point it at a fake. */
  claudeBin?: string;
}

/** Legacy Claude Code IDs are aliases of the same native transport. */
export function parseNativeModel(
  providerModel: string,
): { cli: NativeCli; model: string } | null {
  if (providerModel.startsWith("claude-") && !providerModel.includes(":")) {
    return { cli: "claude", model: providerModel };
  }
  const [prefix, ...rest] = providerModel.split(":");
  const cli = NATIVE_CLIS.find((candidate) => candidate === prefix);
  const model = rest.join(":");
  return cli && model && isAvailableOpenCodeRoute(providerModel)
    ? { cli, model }
    : null;
}

export { claudeNativeArgs } from "./supervision/claude-args";

export function createNativeAgent(
  logger: EndpointLogger,
  toolExecutionContext: ToolExecutionContext,
  nativeRun: NativeRunContext,
  options: NativeAgentOptions = {},
): { chat: (modelId: string) => LanguageModelV4 } {
  return {
    chat: (modelId: string): LanguageModelV4 =>
      new NativeAgentLanguageModel(
        modelId,
        logger,
        toolExecutionContext,
        nativeRun,
        options,
      ),
  };
}

class NativeAgentLanguageModel implements LanguageModelV4 {
  readonly specificationVersion = "v4" as const;
  // eslint-disable-next-line i18next/no-literal-string -- provider identifier
  readonly provider = "native-agent";
  readonly supportedUrls: Record<string, RegExp[]> = {};

  constructor(
    readonly modelId: string,
    private readonly logger: EndpointLogger,
    private readonly toolExecutionContext: ToolExecutionContext,
    private readonly nativeRun: NativeRunContext,
    private readonly options: NativeAgentOptions,
  ) {}

  async doGenerate(
    options: LanguageModelV4CallOptions,
  ): Promise<LanguageModelV4GenerateResult> {
    const { stream } = await this.doStream(options);
    let text = "";
    let finish: Extract<LanguageModelV4StreamPart, { type: "finish" }> | null =
      null;
    const reader = stream.getReader();
    let read = await reader.read();
    while (!read.done) {
      if (read.value.type === "text-delta") {
        text += read.value.delta;
      } else if (read.value.type === "finish") {
        finish = read.value;
      }
      read = await reader.read();
    }
    const content: LanguageModelV4Content[] = text
      ? [{ type: "text", text }]
      : [];
    return {
      content,
      finishReason: finish?.finishReason ?? {
        unified: "other",
        raw: undefined,
      },
      usage: finish?.usage ?? {
        inputTokens: {
          total: 0,
          noCache: 0,
          cacheRead: 0,
          cacheWrite: 0,
        },
        outputTokens: { total: 0, text: undefined, reasoning: undefined },
      },
      ...(finish?.providerMetadata
        ? { providerMetadata: finish.providerMetadata }
        : {}),
      warnings: [],
    };
  }

  async doStream(
    options: LanguageModelV4CallOptions,
  ): Promise<LanguageModelV4StreamResult> {
    const stream = await withPartsFixture(
      this.toolExecutionContext,
      this.modelId,
      () => Promise.resolve(this.liveStream(options)),
    );
    return { stream };
  }

  private liveStream(
    options: LanguageModelV4CallOptions,
  ): ReadableStream<LanguageModelV4StreamPart> {
    const parsed = parseNativeModel(this.modelId);
    const { logger, nativeRun, modelId } = this;
    const { threadId, streamRunId } = this.toolExecutionContext;
    const useSupervision = this.options.claudeBin === undefined;
    const claudeBin = this.options.claudeBin ?? "claude";
    const cancelled = new AbortController();
    const abortSignal = combineAbortSignals([
      cancelled.signal,
      ...(options.abortSignal ? [options.abortSignal] : []),
      ...(nativeRun.meter ? [nativeRun.meter.signal] : []),
    ]);
    let consumerCancelled = false;

    return new ReadableStream<LanguageModelV4StreamPart>({
      cancel(): void {
        consumerCancelled = true;
        cancelled.abort();
      },
      async start(controller): Promise<void> {
        controller.enqueue({ type: "stream-start", warnings: [] });
        if (!parsed) {
          controller.enqueue({
            type: "error",
            error: new Error(
              // eslint-disable-next-line i18next/no-literal-string -- configuration error
              `Unknown native agent model: ${modelId}`,
            ),
          });
          controller.close();
          return;
        }
        const policy = nativeRun.policy;
        if (
          policy &&
          (policy.cli !== parsed.cli || policy.model !== parsed.model)
        ) {
          controller.enqueue({
            type: "error",
            error: new Error(
              "The native launch policy does not match the provider model.",
            ),
          });
          controller.close();
          return;
        }
        const inferenceOnly = parsed.cli === "open-code";
        const runId = crypto.randomUUID();
        const dirs = createRunDirs(
          nativeRun.workspaceRoot,
          threadId,
          runId,
          inferenceOnly ? undefined : nativeRun.repository,
        );
        const { workspace, runDir, scratch } = dirs;
        const mapper = new NativePartsMapper(parsed.cli);
        nativeRun.meter?.liveTurnStarted?.();
        let attachmentIndex = 0;
        let gateway: RunToolGateway | undefined;
        let workerTarget: NativeWorkerTarget | undefined;
        let gatewayEnded = false;
        let interrupt: (() => Promise<boolean>) | undefined;
        try {
          const storeAttachment = (attachment: SeedAttachment): string => {
            attachmentIndex += 1;
            return saveAttachment(scratch, runId, attachmentIndex, attachment);
          };
          const claimed = await nativeRun.session?.claim({
            cli: parsed.cli,
            model: parsed.model,
            workspace,
          });
          if (claimed === null || abortSignal.aborted) {
            return;
          }
          // Admission chose the account of a chat turn. Side calls such as a
          // summary have no admission and take the next account themselves.
          const claudeAccount =
            parsed.cli === "claude" && useSupervision
              ? (nativeRun.meter?.claudeAccount ??
                (await pickClaudeAccount(abortSignal))?.id ??
                MAIN_CLAUDE_ACCOUNT)
              : MAIN_CLAUDE_ACCOUNT;
          const claudeDir = claudeAccountDir(claudeAccount);
          const resumed =
            !inferenceOnly &&
            claimed?.sessionId &&
            (parsed.cli !== "claude" ||
              claudeTranscriptMatches(
                workspace,
                claimed.sessionId,
                claimed.cursor,
                claudeDir,
              ))
              ? claimed
              : undefined;
          const sessionId = resumed?.sessionId ?? runId;
          const sourceHistory =
            resumed?.messages ?? nativeRun.session?.fullHistory;
          const turnContext = nativeTurnContext(options.prompt);
          const withTurnContext = (built: {
            history: NativeHistoryTurn[];
            prompt: string;
          }): typeof built => ({
            ...built,
            prompt: turnContext + built.prompt,
          });
          const chatSeed = sourceHistory
            ? await buildNativeHistory(
                sourceHistory,
                storeAttachment,
                inferenceOnly,
              )
            : ((): { history: NativeHistoryTurn[]; prompt: string } => {
                const { blocks } = nativePromptTurns(
                  options.prompt,
                  storeAttachment,
                  inferenceOnly,
                );
                const latest = blocks.at(-1);
                const latestUser =
                  latest?.role === "user" ? blocks.pop() : undefined;
                return {
                  history: blocks.map(({ role, text }) => ({
                    role,
                    content: text,
                  })),
                  prompt: latestUser?.text ?? "Continue from the last turn.",
                };
              })();
          const seed = withTurnContext(chatSeed);
          const chatPrompt = nativeSystemPrompt(options.prompt);
          // Only a run inside a repository, which policy limits to local admins.
          const projectRules =
            !inferenceOnly && nativeRun.repository
              ? missingProjectRules(parsed.cli, nativeRun.repository)
              : [];
          // The vibe-coder skill already brings the local rules.
          const system = [
            chatPrompt,
            ...projectRules.filter((rules) => !chatPrompt.includes(rules)),
          ].join("\n\n");
          const seedChars = (input: {
            prompt: string;
            history: NativeHistoryTurn[];
          }): number =>
            system.length +
            input.prompt.length +
            input.history.reduce(
              (total, turn) => total + turn.content.length,
              0,
            );
          if (!inferenceOnly) {
            logProviderRequest("native-agent", () =>
              JSON.stringify(
                {
                  cli: parsed.cli,
                  model: parsed.model,
                  resumed: !!resumed,
                  cwd: workspace,
                  system,
                  history: seed.history,
                  prompt: seed.prompt,
                },
                null,
                2,
              ),
            );
          }
          const onEvent = (
            event: NativeEvent,
            priorCostUsd: number | undefined,
          ): void => {
            if (!inferenceOnly) {
              nativeRun.session?.observe(event);
            }
            const currentEvent = nativeTurnCostEvent(event, priorCostUsd);
            nativeRun.meter?.observe(currentEvent);
            if (
              gatewayEnded &&
              (event.type === "text-delta" ||
                event.type === "reasoning-delta" ||
                event.type === "tool-start")
            ) {
              return;
            }
            for (const part of mapper.push(currentEvent)) {
              if (!consumerCancelled) {
                controller.enqueue(part);
              }
            }
          };
          const pump = nativeRun.session?.gateway;
          if (!inferenceOnly && pump && Object.keys(pump.tools).length > 0) {
            const started = await startRunToolGateway({
              runDir,
              logger,
              signal: abortSignal,
              tools: pump.tools,
              call: (request) =>
                pump.dispatch({
                  request,
                  recordCall: (toolCallId, replied) => {
                    const journal =
                      workerTarget && openNativeWorkerJournal(workerTarget);
                    try {
                      journal?.recordGatewayCall(toolCallId, replied);
                    } finally {
                      journal?.close();
                    }
                  },
                  emit: (part) => {
                    if (!consumerCancelled) {
                      controller.enqueue(part);
                    }
                  },
                  endTurn: () => {
                    if (!gatewayEnded && gateway) {
                      gatewayEnded = true;
                      gateway.closeAdmission();
                      void gateway
                        .waitForIdle()
                        .then(() => interrupt?.())
                        .catch((error: Error) => {
                          logger.error(
                            "[NativeAgent] Gateway shutdown failed",
                            {
                              error: error.message,
                            },
                          );
                        });
                    }
                  },
                }),
            });
            if (!started.success) {
              if (!consumerCancelled && !abortSignal.aborted) {
                controller.enqueue({
                  type: "error",
                  error: new Error(started.message),
                });
              }
              return;
            }
            gateway = started.data;
          }

          const runGateway = gateway;
          const supervisedTarget = (
            attempt: 0 | 1,
          ): NativeWorkerTarget | null =>
            useSupervision && threadId && streamRunId
              ? LocalStreamRuns.bindNative(
                  threadId,
                  streamRunId,
                  nativeRun.workspaceRoot,
                  attempt,
                )
              : null;
          const baseLaunch = {
            model: parsed.model,
            workspace,
            runDir,
            gateway: runGateway !== undefined,
          };
          const execute = async (
            launch: NativeLaunch,
            attempt: 0 | 1,
            chars: number,
          ): Promise<Pick<RunResult, "status" | "threadId">> => {
            const priorCostUsd =
              attempt === 0
                ? (resumed?.cumulativeCostUsd ?? undefined)
                : undefined;
            nativeRun.meter?.noteSeedChars(chars);
            const observe = (event: NativeEvent): void =>
              onEvent(event, priorCostUsd);
            const target = supervisedTarget(attempt);
            if (target) {
              workerTarget = target;
              const started = startNativeWorker(target, launch, {
                seedChars: chars,
                priorCostUsd,
              });
              const requestId = crypto.randomUUID();
              const over = Promise.withResolvers<void>();
              interrupt = async (): Promise<boolean> => {
                await started;
                return (
                  (await controlNativeWorker(target, {
                    type: "interrupt",
                    requestId,
                  })) === "accepted"
                );
              };
              const onAbort = (): void => {
                // A command that exits now would leave the worker running.
                trackBackgroundWork(over.promise);
                void interrupt?.().catch((error: Error) => {
                  logger.error("[NativeAgent] Native worker interrupt failed", {
                    error: error.message,
                  });
                });
              };
              abortSignal.addEventListener("abort", onAbort, { once: true });
              if (abortSignal.aborted) {
                onAbort();
              }
              try {
                await started;
                let ended:
                  | Extract<NativeEvent, { type: "turn-end" }>
                  | undefined;
                const result: Pick<RunResult, "status" | "threadId"> = {
                  status: "failed",
                  threadId: "",
                };
                let resumeMismatch = false;
                const followed = await followNativeWorker(target, {
                  after: 0,
                  onRecord: ({ entry }) => {
                    if (entry.type === "settled") {
                      resumeMismatch = entry.status === "resume-mismatch";
                      result.status =
                        entry.status === "completed" ||
                        entry.status === "interrupted"
                          ? entry.status
                          : "failed";
                      result.threadId = entry.sessionId;
                    } else if (entry.type === "turn-end") {
                      ended = entry;
                    } else if (entry.type !== "steered") {
                      observe(entry);
                    }
                  },
                });
                if (
                  resumeMismatch &&
                  (launch.cli === "codex" || launch.cli === "agy")
                ) {
                  return Promise.reject(
                    launch.cli === "codex"
                      ? new CodexResumeMismatchError()
                      : new AntigravityResumeMismatchError(),
                  );
                }
                if (followed !== "settled") {
                  return Promise.reject(
                    new Error("Native worker journal is unavailable."),
                  );
                }
                if (ended) {
                  // The CLI may still write to its transcript after its result.
                  const cursor =
                    launch.cli === "claude" && ended.cursor
                      ? claudeTranscriptCursor(
                          workspace,
                          result.threadId,
                          claudeDir,
                        )
                      : null;
                  onEvent(cursor ? { ...ended, cursor } : ended, priorCostUsd);
                }
                return result;
              } finally {
                over.resolve();
                abortSignal.removeEventListener("abort", onAbort);
              }
            }

            // Rowless runs remain in process and do not write a durable journal.
            const currentRun =
              launch.cli === "claude"
                ? new StructuredRun(
                    {
                      bin: claudeBin,
                      args:
                        launch.args ??
                        claudeNativeArgs({
                          ...launch,
                          systemPromptFile: writeRunFile(
                            runDir,
                            "system.md",
                            system,
                          ),
                          ...(runGateway
                            ? { mcpConfigFile: claudeMcpConfig(runGateway) }
                            : {}),
                        }),
                      env: {
                        NODE_ENV: process.env.NODE_ENV,
                        HOME: process.env.HOME,
                        PATH: process.env.PATH,
                        USERPROFILE: process.env.USERPROFILE,
                        CLAUDE_CONFIG_DIR: claudeDir,
                        TERM: process.env.TERM,
                        LANG: process.env.LANG,
                        ...(runGateway
                          ? { MCP_TOOL_TIMEOUT: "2147483647" }
                          : {}),
                        FAKE_CLAUDE_ARGS_OUT: process.env.FAKE_CLAUDE_ARGS_OUT,
                        FAKE_CLAUDE_RECORD_SESSION:
                          process.env.FAKE_CLAUDE_RECORD_SESSION,
                      },
                      onEvent: observe,
                      stdin: launch.prompt,
                    },
                    { cwd: workspace, name: "native", prompt: launch.prompt },
                  )
                : createNativeCliRunner({
                    ...launch,
                    mcpServers: runGateway ? [runGateway.mcpServer] : [],
                    onEvent: observe,
                  });
            interrupt = (): Promise<boolean> => currentRun.interrupt();
            const onAbort = (): void => {
              void currentRun.interrupt().catch(() => currentRun.cancel());
            };
            if (abortSignal.aborted) {
              currentRun.cancel();
            } else {
              abortSignal.addEventListener("abort", onAbort, { once: true });
            }
            try {
              await currentRun.start();
              return await currentRun.result();
            } finally {
              abortSignal.removeEventListener("abort", onAbort);
              await currentRun.close();
            }
          };
          const claudeMcpConfig = (activeGateway: RunToolGateway): string =>
            writeRunFile(
              runDir,
              "mcp.json",
              JSON.stringify({
                mcpServers: {
                  vibe: {
                    type: "stdio",
                    command: activeGateway.mcpServer.command,
                    args: activeGateway.mcpServer.args,
                  },
                },
              }),
            );
          let launch: NativeLaunch;
          if (parsed.cli === "claude") {
            appendClaudeHistory({
              workspace,
              sessionId,
              cursor: resumed?.cursor ?? null,
              model: parsed.model,
              history: seed.history,
              configDir: claudeDir,
            });
            const systemPromptFile = writeRunFile(runDir, "system.md", system);
            const mcpConfigFile = runGateway && claudeMcpConfig(runGateway);
            const resume = !!resumed || seed.history.length > 0;
            const budgetUsd = nativeRun.meter?.budgetUsd() ?? null;
            const prepared =
              policy &&
              prepareClaudeNativeLaunch({
                policy,
                runDir,
                workspace,
                sessionId,
                resume,
                systemPromptFile,
                mcpConfigFile,
                budgetUsd,
              });
            if (prepared && !prepared.success) {
              await Promise.reject(new Error(prepared.message));
              return;
            }
            launch = {
              ...baseLaunch,
              cli: "claude",
              prompt: seed.prompt,
              sessionId,
              resume,
              budgetUsd,
              scratch: nativeRun.repository === undefined,
              args: prepared ? [...prepared.data.args] : undefined,
              account: claudeAccount,
              configDir: claudeDir,
            };
          } else if (parsed.cli === "open-code") {
            launch = {
              ...baseLaunch,
              ...seed,
              cli: "open-code",
              gateway: false,
              system,
            };
          } else {
            launch = {
              ...baseLaunch,
              cli: parsed.cli,
              ...seed,
              system,
              resumeSessionId: resumed?.sessionId ?? undefined,
              resumeCursor: resumed?.cursor,
              policy: policy && {
                cli: parsed.cli,
                model: policy.model,
                sandbox: policy.sandbox,
                network: policy.network,
                effort: policy.effort,
              },
            };
          }
          const result = await execute(launch, 0, seedChars(seed)).catch(
            async (error: Error) => {
              if (
                !(
                  error instanceof CodexResumeMismatchError ||
                  error instanceof AntigravityResumeMismatchError
                ) ||
                (launch.cli !== "codex" && launch.cli !== "agy") ||
                !nativeRun.session ||
                abortSignal.aborted
              ) {
                return Promise.reject(error);
              }
              // The app server verified a cursor mismatch before inference started.
              const fresh = withTurnContext(
                await buildNativeHistory(
                  nativeRun.session.fullHistory,
                  storeAttachment,
                ),
              );
              return execute(
                {
                  ...launch,
                  ...fresh,
                  resumeSessionId: undefined,
                  resumeCursor: undefined,
                },
                1,
                seedChars(fresh),
              );
            },
          );
          logger.debug("[NativeAgent] Turn ended", {
            model: parsed.model,
            status: result.status,
            sessionId: result.threadId,
          });
        } catch (error) {
          logger.error("[NativeAgent] Turn failed to start", {
            error: error instanceof Error ? error.message : String(error),
          });
          if (!mapper.done && !consumerCancelled) {
            controller.enqueue({ type: "error", error });
          }
        } finally {
          nativeRun.meter?.liveTurnSettled?.();
          await gateway?.close();
          removeRunDir(runDir);
          if (!consumerCancelled) {
            controller.close();
          }
        }
      },
    });
  }
}
