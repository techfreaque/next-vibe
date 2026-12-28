import "server-only";

import { appendFileSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { and, desc, eq, inArray, sql } from "drizzle-orm";
import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import { drainBackgroundWork } from "next-vibe/core/utils/background-work";
import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { httpFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { CLI_BYPASS_USER_ID } from "next-vibe/platforms/cli/auth/cli-bypass-user";
import { getCliUser } from "next-vibe/platforms/cli/auth/cli-user";
import { z } from "zod";

import { CreditUsageChannel } from "@/credits/usage-channel";
import {
  currentCreditUsageChannel,
  runWithLedgerUsage,
} from "@/credits/usage-channel-context";

import { chatModelDefinitions, ChatModelId } from "../ai-stream/models";
import { DEFAULT_ANTIGRAVITY_MODEL } from "../ai-stream/providers/native-agent/antigravity/run";
import { evaluateNativeRunPolicy } from "../ai-stream/providers/native-agent/options/policy";
import {
  type NativeReasoningEffort,
  nativeReasoningEffortSchema,
} from "../ai-stream/providers/native-agent/options/schema";
import {
  findRunning,
  serveControl,
} from "../ai-stream/providers/native-agent/runtime/control";
import {
  acknowledgeAgentMessages,
  queueAgentMessage,
  readAgentMessages,
  startJournalTurn,
} from "../ai-stream/providers/native-agent/runtime/journal";
import {
  type AgentMeta,
  readMeta,
  writeMeta,
} from "../ai-stream/providers/native-agent/runtime/meta";
import {
  agentDir,
  stateDir,
  transcriptTail,
} from "../ai-stream/providers/native-agent/runtime/paths";
import {
  AgentError,
  type AgentErrorCode,
} from "../ai-stream/providers/native-agent/runtime/types";
import { nativeWorkspaceRoot } from "../ai-stream/providers/native-agent/workspace";
import {
  AbortReason,
  StreamAbortError,
} from "../ai-stream/repository/core/constants";
import { cancelNativeChat } from "../ai-stream/repository/core/native-chat-lifecycle/cancel";
import {
  type NativeClaimRow,
  readNativeClaim,
} from "../ai-stream/repository/core/native-chat-lifecycle/claim";
import { steerNativeChat } from "../ai-stream/repository/core/native-chat-lifecycle/steer";
import { mayUseNamedAiRunSession } from "../ai-stream/run/constants";
import { aiRunNames } from "../ai-stream/run/names/db";
import { readNamedThread } from "../ai-stream/run/names/repository";
import { scopedTranslation as streamTranslation } from "../ai-stream/stream/i18n";
import { chatMessages, chatThreads } from "../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../chat/enum";
import { chatSettings } from "../chat/settings/db";
import { stableImportUuid } from "../chat/threads/import/parser";
import { agentEnv } from "../env";
import { ApiProvider } from "../models/models";
import { NO_SKILL_ID } from "../skills/constants";
import { stripThinkTags } from "../text-to-speech/content-processing";
import type { RunRequestOutput, RunResponseOutput } from "./definition";
import { AgentStatus, CodingAgentProvider, Sandbox } from "./enum";

export interface NativeCodingContext {
  user: JwtPrivatePayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  toolExecutionContext: ToolExecutionContext;
}

/**
 * The admin a launch acts for, from any surface. A local MCP server calls with
 * the synthetic CLI identity, which owns no chats: it acts for the account the
 * CLI itself would use. A connected instance starts a run that belongs to this
 * instance: its thread, usage and quota are local, only the result goes back.
 */
export async function nativeCodingContext(params: {
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  toolExecutionContext: ToolExecutionContext;
}): Promise<NativeCodingContext | undefined> {
  const { locale, logger } = params;
  let { user } = params;
  const isRemote = Boolean(
    params.toolExecutionContext.remoteHttpDispatch ||
    params.toolExecutionContext.remoteOriginInstanceId,
  );
  const toolExecutionContext: ToolExecutionContext = isRemote
    ? {
        ...params.toolExecutionContext,
        remoteHttpDispatch: undefined,
        remoteOriginInstanceId: undefined,
        remoteConnectionId: undefined,
      }
    : params.toolExecutionContext;
  if (!mayUseNamedAiRunSession(user.isPublic, toolExecutionContext)) {
    return undefined;
  }
  if (!user.isPublic && user.id === CLI_BYPASS_USER_ID && !isRemote) {
    const owner = await getCliUser(logger, locale, true);
    if (!owner.success) {
      logger.warn("Local coding agent owner could not be resolved", {
        reason: owner.message,
      });
      return undefined;
    }
    user = owner.data;
  }
  return !user.isPublic &&
    z.uuid().safeParse(user.id).success &&
    user.roles.includes(UserPermissionRole.ADMIN)
    ? { user, logger, locale, toolExecutionContext }
    : undefined;
}

export function automaticName(provider: RunRequestOutput["provider"]): string {
  return `${provider}-${crypto.randomUUID().slice(0, 12)}`;
}

export function nativeCodingState(
  root: string,
  context: NativeCodingContext,
): string {
  return join(root, "native", context.user.id);
}

const modelIds = Object.values(ChatModelId).filter((model) =>
  chatModelDefinitions[model].providers.some(
    (provider) => provider.apiProvider === ApiProvider.NATIVE_AGENT,
  ),
);
const modelIdSchema = z.enum(ChatModelId);

interface NativeCodingModel {
  id: ChatModelId;
  cli: "codex" | "agy" | "claude";
  /** Model name the CLI gets, with the requested effort if its names carry one. */
  baseModel: string;
  /** Effort named in the requested model, such as "medium" in "…-medium". */
  effort?: NativeReasoningEffort;
}

/** Splits "gemini-4-hydrogen-medium" into the model and its effort. */
function splitEffort(model: string): {
  family: string;
  effort?: NativeReasoningEffort;
} {
  const end = model.lastIndexOf("-");
  const effort = nativeReasoningEffortSchema.safeParse(model.slice(end + 1));
  return end > 0 && effort.success
    ? { family: model.slice(0, end), effort: effort.data }
    : { family: model };
}

/**
 * The catalog model behind a request. Effort is a setting, not part of the
 * model: a name that differs from the catalog only in its effort finds the
 * same model and keeps the requested effort.
 */
export function nativeCodingModel(
  provider: RunRequestOutput["provider"],
  requested: string | undefined,
): NativeCodingModel | AgentError {
  const cli =
    provider === CodingAgentProvider.CODEX
      ? "codex"
      : provider === CodingAgentProvider.ANTIGRAVITY
        ? "agy"
        : provider === CodingAgentProvider.CLAUDE_CODE
          ? "claude"
          : undefined;
  if (!cli) {
    return new AgentError(
      "invalid",
      "OpenCode opens only in a terminal. Pass --interactiveMode, or use claude-code, codex or antigravity.",
    );
  }
  const model =
    requested ||
    (cli === "codex"
      ? process.env.CODEX_MODEL || "gpt-6.2-sol"
      : cli === "agy"
        ? DEFAULT_ANTIGRAVITY_MODEL
        : process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5");
  const routes = modelIds.flatMap((id) =>
    chatModelDefinitions[id].providers
      .filter(
        (route) =>
          route.apiProvider === ApiProvider.NATIVE_AGENT &&
          route.providerModel.startsWith(`${cli}:`),
      )
      .map((route) => ({
        id,
        baseModel: route.providerModel.slice(cli.length + 1),
      })),
  );
  const catalogId = modelIdSchema.safeParse(model).data;
  const exact = routes.find(
    ({ id, baseModel }) => id === catalogId || baseModel === model,
  );
  if (exact) {
    return { ...exact, cli };
  }
  const { family, effort } = splitEffort(model);
  const route =
    effort &&
    routes.find(({ baseModel }) => splitEffort(baseModel).family === family);
  if (route) {
    const named = splitEffort(route.baseModel).effort !== undefined;
    return {
      id: route.id,
      cli,
      baseModel: named ? model : route.baseModel,
      effort,
    };
  }
  return new AgentError(
    "invalid",
    `The catalog has no ${cli} model "${model}". Available: ${routes.map(({ baseModel }) => baseModel).join(", ")}.`,
  );
}

export async function nativeCodingThread(
  context: NativeCodingContext,
  saved: AgentMeta | undefined,
): Promise<
  | {
      thread: NonNullable<Awaited<ReturnType<typeof readNamedThread>>>;
      claim: NativeClaimRow;
    }
  | undefined
> {
  const thread = saved?.nativeName
    ? await readNamedThread(context.user.id, saved.nativeName)
    : undefined;
  const claim = thread && (await readNativeClaim(context.user.id, thread.id));
  return thread && claim ? { thread, claim } : undefined;
}

const preamble = new URL("./preamble.md", import.meta.url);

function appendTranscript(
  dir: string,
  name: string,
  role: string,
  content: string,
): void {
  if (content) {
    appendFileSync(
      join(agentDir(dir, name), "transcript.md"),
      `\n## ${role}\n\n${content}\n`,
      {
        mode: 0o600,
      },
    );
  }
}

export async function nativeCodingTail(
  context: NativeCodingContext,
  saved: AgentMeta,
  lines: number,
): Promise<string | undefined> {
  if (lines <= 0) {
    return "";
  }
  if (!saved.nativeName) {
    return undefined;
  }
  const rows = await db
    .select({
      role: chatMessages.role,
      content: chatMessages.content,
      error: chatMessages.errorMessage,
      tool: sql<
        string | null
      >`${chatMessages.metadata}->'toolCall'->>'toolName'`,
    })
    .from(aiRunNames)
    .innerJoin(
      chatThreads,
      and(
        eq(aiRunNames.threadId, chatThreads.id),
        eq(chatThreads.userId, context.user.id),
      ),
    )
    .innerJoin(chatMessages, eq(chatMessages.threadId, chatThreads.id))
    .where(
      and(
        eq(aiRunNames.ownerId, context.user.id),
        inArray(aiRunNames.name, [
          ...(saved.nativeHistory ?? []),
          saved.nativeName,
        ]),
        inArray(chatMessages.role, [
          ChatMessageRole.USER,
          ChatMessageRole.ASSISTANT,
          ChatMessageRole.TOOL,
          ChatMessageRole.ERROR,
        ]),
      ),
    )
    .orderBy(desc(chatMessages.createdAt), desc(chatMessages.id))
    .limit(lines);
  if (!rows.length) {
    return undefined;
  }
  const chunks = rows.toReversed().map((row) => {
    switch (row.role) {
      case ChatMessageRole.TOOL:
        return `- ${row.tool ?? "tool"}`;
      case ChatMessageRole.ERROR:
        return `## error\n\n${row.error ?? row.content ?? ""}`;
      case ChatMessageRole.USER:
        return `## orchestrator\n\n${row.content ?? ""}`;
      default:
        return `## agent\n\n${stripThinkTags(row.content ?? "")}`;
    }
  });
  return chunks.join("\n\n").trimEnd().split(/\r?\n/).slice(-lines).join("\n");
}

export async function usesVibeCoder(userId: string): Promise<boolean> {
  const [settings] = await db
    .select({ codingAgent: chatSettings.codingAgent })
    .from(chatSettings)
    .where(eq(chatSettings.userId, userId))
    .limit(1);
  return settings?.codingAgent === "next-vibe-coder";
}

/**
 * Hands a message to the running turn, or keeps it for the next one. It never
 * starts a turn: that would run inside the sender and end with it.
 */
export async function steerNativeCodingAgent(params: {
  context: NativeCodingContext;
  claim: NativeClaimRow;
  message: string;
  dir: string;
  name: string;
}): Promise<{ queued: boolean } | AgentError> {
  const { context, claim, message, dir, name } = params;
  if (message.length > 16_384) {
    return new AgentError(
      "invalid",
      "A message to a running native agent must be 16,384 characters or fewer.",
    );
  }
  const outcome = await steerNativeChat({
    thread: claim,
    user: context.user,
    logger: context.logger,
    textOnly: true,
    intent: {
      // Repeating a message to the same turn finds the first one's receipt.
      requestId: stableImportUuid(
        "coding-agent-say",
        claim.id,
        claim.streamingRunId ?? "",
        message,
      ),
      text: message,
      parentId: null,
      authorName: null,
    },
  });
  if (outcome === "accepted") {
    appendTranscript(dir, name, "orchestrator (mid-turn)", message);
    return { queued: false };
  }
  if (outcome === "indeterminate") {
    return new AgentError(
      "unavailable",
      "The native agent did not confirm delivery yet. Send the same message again to read the outcome; it is delivered only once.",
    );
  }
  queueAgentMessage(dir, name, message);
  return { queued: true };
}

export async function interruptNativeCodingAgent(
  context: NativeCodingContext,
  saved: AgentMeta,
): Promise<{ interrupted: boolean } | AgentError> {
  const session = await nativeCodingThread(context, saved);
  if (!session || session.claim.streamingState === ThreadStreamingState.IDLE) {
    return { interrupted: false };
  }
  const outcome = await cancelNativeChat(
    session.claim,
    context.user,
    context.logger,
    true,
  );
  return outcome === "accepted"
    ? { interrupted: true }
    : outcome === "not-running"
      ? { interrupted: false }
      : new AgentError(
          "unavailable",
          "The native agent did not confirm interruption.",
        );
}

function agentErrorCodeForResponseType(
  errorType: ErrorResponseType["errorType"],
): AgentErrorCode {
  switch (errorType.errorCode) {
    case 400:
      return "invalid";
    case 404:
      return "not_found";
    case 409:
      return "conflict";
    default:
      return "unavailable";
  }
}

/** Below the 30 seconds a caller waits for an answer. */
const INTERRUPT_WAIT_MS = 25_000;

const partialThreadSchema = z.object({ threadId: z.uuid() });

export async function runNativeCodingAgent(params: {
  context: NativeCodingContext;
  data: RunRequestOutput;
  name?: string;
  prompt: string;
  provider: NonNullable<RunRequestOutput["provider"]>;
  model: NativeCodingModel;
}): Promise<RunResponseOutput | AgentError> {
  const { context, data, name, prompt, provider, model } = params;
  const { user, logger, locale, toolExecutionContext } = context;
  const started = Date.now();
  const root = stateDir();
  const dir = nativeCodingState(root, context);
  if (name && (await findRunning(root, name))) {
    return new AgentError(
      "conflict",
      `Agent "${name}" is running. Use coding-agent-say to steer it or choose another name.`,
    );
  }

  const controller = new AbortController();
  const signal = combineAbortSignals([
    toolExecutionContext.abortSignal,
    controller.signal,
  ]);
  const stop = (): void =>
    controller.abort(
      new StreamAbortError(
        AbortReason.USER_CANCELLED,
        undefined,
        "legacy-control",
      ),
    );
  let threadId = "";
  let cwd = process.cwd();
  let active = true;
  let admitted = false;
  let waiting = false;
  const finished = Promise.withResolvers<void>();
  let turn: ReturnType<typeof startJournalTurn> | undefined;
  const control = name
    ? await serveControl(
        root,
        { name, cwd, threadId, provider, nativeOwnerId: user.id },
        {
          say: async (message) => {
            const claim =
              admitted && active && threadId
                ? await readNativeClaim(user.id, threadId)
                : undefined;
            if (!claim) {
              queueAgentMessage(dir, name, message);
              waiting = true;
              return { queued: true };
            }
            const outcome = await steerNativeCodingAgent({
              context,
              claim,
              message,
              dir,
              name,
            });
            if (outcome instanceof AgentError) {
              return Promise.reject(outcome);
            }
            waiting ||= outcome.queued;
            return outcome;
          },
          interrupt: async () => {
            if (!active && !signal.aborted) {
              return false;
            }
            stop();
            await finished.promise;
            // The stopped run stays tracked until its worker and every
            // command below it ended.
            return (await drainBackgroundWork(INTERRUPT_WAIT_MS))
              ? true
              : Promise.reject(
                  new AgentError(
                    "unavailable",
                    `Agent "${name}" has not confirmed the stop yet. Interrupt it again.`,
                  ),
                );
          },
          tail: (lines) => transcriptTail(dir, name, lines),
        },
      )
    : undefined;
  process.once("SIGTERM", stop);
  try {
    const saved = name ? readMeta(dir, name) : undefined;
    if (saved && !saved.nativeName && !data.fresh) {
      return new AgentError(
        "conflict",
        `Agent "${name}" was saved before agents became chats, so its conversation cannot continue. Its last reply stays readable with coding-agent-list. Pass --fresh to start a new conversation under this name.`,
      );
    }
    if (!data.fresh && saved?.provider && saved.provider !== provider) {
      return new AgentError(
        "conflict",
        "The saved conversation uses another provider. Pass --fresh to start a new one.",
      );
    }
    const session = await nativeCodingThread(context, saved);
    if (session && session.claim.streamingState !== ThreadStreamingState.IDLE) {
      return new AgentError(
        "conflict",
        `Agent "${name}" is running. Use coding-agent-say to steer it or choose another name.`,
      );
    }
    const previous = data.fresh ? undefined : saved;
    cwd = resolve(data.cwd ?? previous?.cwd ?? process.cwd());
    const effort =
      data.effort ||
      (data.model ? model.effort : undefined) ||
      previous?.effort ||
      model.effort ||
      (model.cli === "codex" ? process.env.CODEX_EFFORT || "high" : undefined);
    const parsedEffort = nativeReasoningEffortSchema
      .optional()
      .safeParse(effort);
    if (!parsedEffort.success) {
      return new AgentError(
        "invalid",
        `Unsupported native reasoning effort "${effort}".`,
      );
    }
    const sandbox = data.sandbox ?? previous?.sandbox;
    const policy = evaluateNativeRunPolicy({
      cli: model.cli,
      baseModel: model.baseModel,
      auth: { user, isIncognito: false, relayReceiver: false },
      workspaceRoot: nativeWorkspaceRoot(agentEnv.NATIVE_AGENT_WORKSPACE_ROOT),
      // The admin names the folder. Credential and system folders stay refused.
      allowedRepoRoots: [cwd],
      requireGitRepo: false,
      runOptions: {
        cwd,
        ...(sandbox ? { sandbox } : {}),
        ...(parsedEffort.data ? { effort: parsedEffort.data } : {}),
        ...(sandbox === Sandbox.FULL_ACCESS ? { network: "on" } : {}),
      },
    });
    if (!policy.ok) {
      return new AgentError("invalid", policy.reason);
    }
    if (signal.aborted) {
      return new AgentError("unavailable", "The agent command was cancelled.");
    }

    const nativeName = name
      ? (previous?.nativeName ?? `cli-${crypto.randomUUID()}`)
      : undefined;
    const nativeHistory =
      data.fresh && saved?.nativeName
        ? [...(saved.nativeHistory ?? []), saved.nativeName]
        : saved?.nativeHistory;
    const meta: AgentMeta = {
      threadId: previous?.threadId ?? "",
      nativeName,
      nativeHistory,
      provider,
      cwd: policy.policy.repository ?? cwd,
      // The catalog id alone would resume under the catalog's own effort name.
      model: model.effort ? model.baseModel : model.id,
      effort: policy.policy.effort,
      sandbox: policy.policy.sandbox,
      startedAt: new Date(started).toISOString(),
      last: saved?.last,
    };
    threadId = meta.threadId;
    if (control && name) {
      control.update(threadId, cwd, provider);
      writeMeta(dir, name, meta);
      appendTranscript(dir, name, "orchestrator", prompt);
    }
    const queued = name ? readAgentMessages(dir, name) : [];
    const inPrompt = queued.map(({ id }) => id);
    admitted = true;
    /** A message that came before the turn could take one joins it here. */
    const deliverWaiting = async (): Promise<void> => {
      const claim =
        name && threadId ? await readNativeClaim(user.id, threadId) : undefined;
      if (!claim || !name) {
        waiting = active;
        return;
      }
      for (const { id, message } of readAgentMessages(dir, name)) {
        if (inPrompt.includes(id)) {
          continue;
        }
        const outcome = await steerNativeCodingAgent({
          context,
          claim,
          message,
          dir,
          name,
        });
        if (outcome instanceof AgentError || outcome.queued) {
          waiting = active;
          return;
        }
        acknowledgeAgentMessages(dir, name, [id]);
      }
    };

    const journal = startJournalTurn(
      root,
      name ?? automaticName(provider),
      provider,
    );
    turn = journal;
    let lastMessage = "";
    const { AiStreamRepository } = await import("../ai-stream/repository");
    const run = (): ReturnType<typeof AiStreamRepository.runAndWait> =>
      AiStreamRepository.runAndWait({
        data: {
          name: nativeName,
          taskTitle: data.taskTitle?.trim().slice(0, 100) || name,
          model: model.id,
          skill: NO_SKILL_ID,
          favoriteId: undefined,
          appendThreadId: undefined,
          subFolderId: undefined,
          instructions:
            session && !data.fresh ? undefined : readFileSync(preamble, "utf8"),
          rootFolderId: DefaultFolderId.BACKGROUND,
          excludeMemories: true,
          prompt:
            queued.length === 0
              ? prompt
              : `Queued messages from the orchestrator:\n\n${queued.map((entry) => entry.message).join("\n\n")}\n\nCurrent request:\n\n${prompt}`,
        },
        user,
        logger,
        locale,
        t: streamTranslation.scopedT(locale).t,
        nativePolicy: {
          ...policy.policy,
          reportProgress: (type, text) => {
            if (waiting) {
              waiting = false;
              void deliverWaiting().catch((error: Error) => {
                waiting = true;
                logger.error("A waiting agent message was not delivered", {
                  name,
                  error: error.message,
                });
              });
            }
            if (type === "message") {
              lastMessage = text;
            }
            try {
              journal.progress(type, text);
            } catch (error) {
              // The feed is for watching. The run goes on without this line.
              logger.warn("Coding agent progress could not be saved", {
                name,
                error: parseError(error).message,
              });
            }
          },
        },
        toolExecutionContext: {
          ...toolExecutionContext,
          abortSignal: signal,
          emitPartialToolResult: async (value) => {
            const parsed = partialThreadSchema.safeParse(value);
            if (parsed.success) {
              threadId = parsed.data.threadId;
              if (control && name) {
                control.update(threadId, cwd, provider);
                writeMeta(dir, name, { ...meta, threadId });
              }
            }
          },
        },
      });
    // A connected instance's channel bills chats to the wallet here. An agent is
    // this admin's own run on their own subscription, wherever they start it.
    const result = await (currentCreditUsageChannel()?.channel ===
    CreditUsageChannel.REMOTE
      ? runWithLedgerUsage({}, run)
      : run());
    active = false;
    const message = result.success ? (result.data.text ?? "") : "";
    const emptyAntigravityReply = model.cli === "agy" && !message.trim();
    const status = signal.aborted
      ? AgentStatus.INTERRUPTED
      : result.success && !emptyAntigravityReply
        ? AgentStatus.COMPLETED
        : AgentStatus.FAILED;
    const error =
      status === AgentStatus.FAILED
        ? result.success
          ? streamTranslation.scopedT(locale).t("errors.noResponse")
          : withProviderReason(result)
        : undefined;
    if (message && message.trim() !== lastMessage) {
      turn.progress("message", message);
    }
    turn.finish(status);
    const errorType = !result.success ? result.errorType : undefined;
    const errorCode = errorType
      ? agentErrorCodeForResponseType(errorType)
      : "unavailable";
    if (!name) {
      return error
        ? new AgentError(errorCode, error, errorType)
        : { output: message, durationMs: Date.now() - started };
    }
    if (status === AgentStatus.COMPLETED) {
      acknowledgeAgentMessages(dir, name, inPrompt);
    }
    appendTranscript(dir, name, "agent", message);
    const finalMeta =
      data.fresh && status === AgentStatus.FAILED && saved
        ? saved
        : { ...meta, threadId };
    writeMeta(dir, name, {
      ...finalMeta,
      last: { status, message, error, finishedAt: new Date().toISOString() },
    });
    if (error) {
      return new AgentError(
        errorCode,
        `Agent "${name}" failed: ${error} (thread ${threadId || "not opened"})`,
        errorType,
      );
    }
    return {
      output: message,
      durationMs: Date.now() - started,
      nameOut: name,
      threadId,
      status:
        status === AgentStatus.INTERRUPTED
          ? AgentStatus.INTERRUPTED
          : AgentStatus.COMPLETED,
    };
  } finally {
    active = false;
    process.removeListener("SIGTERM", stop);
    turn?.close();
    finished.resolve();
    await control?.close();
  }
}

/**
 * The localized stream message hides why the provider failed ("The AI response
 * failed to complete"). A coding agent's orchestrator needs the upstream reason
 * (unknown model, auth expiry, quota), so append the recorded provider error.
 */
function withProviderReason(result: ErrorResponseType): string {
  const evidence = httpFailureSource(result)?.evidence;
  const reason =
    typeof evidence === "object" &&
    evidence !== null &&
    "providerError" in evidence
      ? evidence.providerError
      : undefined;
  return typeof reason === "string" && reason.trim()
    ? `${result.message}: ${reason.trim()}`
    : result.message;
}
