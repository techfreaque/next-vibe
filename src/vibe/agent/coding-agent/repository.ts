/**
 * The coding-agent verbs (launch, say, interrupt, list) over ai-stream: every
 * agent is a named ai-stream session of the admin who started it.
 */
import "server-only";

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { z } from "zod";

import {
  callAgent,
  findRunning,
  listRunning,
} from "../ai-stream/providers/native-agent/runtime/control";
import { queueAgentMessage } from "../ai-stream/providers/native-agent/runtime/journal";
import {
  type AgentMeta,
  readMeta,
} from "../ai-stream/providers/native-agent/runtime/meta";
import {
  isValidName,
  stateDir,
  transcriptTail,
} from "../ai-stream/providers/native-agent/runtime/paths";
import { AgentError } from "../ai-stream/providers/native-agent/runtime/types";
import { ThreadStreamingState } from "../chat/enum";
import type { RunRequestOutput, RunResponseOutput } from "./definition";
import { AgentStatus, CodingAgentProvider } from "./enum";
import type { CodingAgentT } from "./i18n";
import { openInteractiveAgent } from "./interactive";
import type { CodingAgentInterruptRequest } from "./interrupt/definition";
import type {
  CodingAgentListRequest,
  CodingAgentListResponse,
} from "./list/definition";
import { currentNativeLast, readNativeLast } from "./list/native-last";
import {
  automaticName,
  interruptNativeCodingAgent,
  type NativeCodingContext,
  nativeCodingContext,
  nativeCodingModel,
  nativeCodingState,
  nativeCodingTail,
  nativeCodingThread,
  runNativeCodingAgent,
  steerNativeCodingAgent,
  usesVibeCoder,
} from "./native-compat";
import type { CodingAgentSayRequest } from "./say/definition";

type AgentSummary = CodingAgentListResponse["agents"][number];
type CodingAgentRouteContext = Parameters<typeof nativeCodingContext>[0] & {
  t: CodingAgentT;
};

const ERROR_TYPES = {
  invalid: ErrorResponseTypes.VALIDATION_ERROR,
  conflict: ErrorResponseTypes.CONFLICT,
  not_found: ErrorResponseTypes.NOT_FOUND,
  unavailable: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
};

function agentFailure(t: CodingAgentT, error: Error): ResponseType<never> {
  return fail({
    message: t("codingAgent.run.post.errors.detail", { detail: error.message }),
    errorType:
      error instanceof AgentError
        ? (error.errorType ?? ERROR_TYPES[error.code])
        : ErrorResponseTypes.UNKNOWN_ERROR,
  });
}

async function guard<T>(
  t: CodingAgentT,
  work: () => Promise<T | AgentError>,
): Promise<ResponseType<T>> {
  try {
    const value = await work();
    return value instanceof AgentError
      ? agentFailure(t, value)
      : success(value);
  } catch (error) {
    return agentFailure(
      t,
      error instanceof Error ? error : new Error(String(error)),
    );
  }
}

/** Every verb acts for one local admin on the agents that admin started. */
async function withContext<T>(
  params: CodingAgentRouteContext,
  work: (context: NativeCodingContext) => Promise<T | AgentError>,
): Promise<ResponseType<T>> {
  const context = await nativeCodingContext(params);
  return context
    ? guard(params.t, () => work(context))
    : fail({
        message: params.t("codingAgent.run.post.errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
}

/** A file can hold a brief too large to pass via a shell argument. */
function textOf(
  inline: string | undefined,
  file: string | undefined,
  what: "task" | "message",
): string | AgentError {
  const filePath = file?.trim() ? file : undefined;
  if (inline?.trim() && filePath) {
    return new AgentError("invalid", "Choose either inline text or a file.");
  }
  let text = inline;
  if (filePath !== undefined) {
    try {
      text = readFileSync(resolve(process.cwd(), filePath), "utf-8");
    } catch {
      return new AgentError(
        "not_found",
        `Cannot read ${what} file ${filePath}.`,
      );
    }
  }
  return !text?.trim()
    ? new AgentError("invalid", `The ${what} is empty.`)
    : text;
}

const sayReplySchema = z.object({ queued: z.boolean().optional() });
const interruptedSchema = z.object({ interrupted: z.boolean() });

function missingAgent(name: string): AgentError {
  return new AgentError("not_found", `No agent named "${name}".`);
}

function savedNames(dir: string): string[] {
  const agents = join(dir, "agents");
  if (!existsSync(agents)) {
    return [];
  }
  return readdirSync(agents, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && isValidName(entry.name))
    .map((entry) => entry.name);
}

async function listAgents(
  root: string,
  data: CodingAgentListRequest,
  context: NativeCodingContext,
): Promise<CodingAgentListResponse | AgentError> {
  const { name } = data;
  if (name !== undefined && !isValidName(name)) {
    return new AgentError("invalid", "Invalid agent name.");
  }
  const matching =
    name === undefined ? undefined : await findRunning(root, name);
  const running =
    name === undefined ? await listRunning(root) : matching ? [matching] : [];
  const dir = nativeCodingState(root, context);
  const active = new Map(
    running
      .filter((info) => info.nativeOwnerId === context.user.id)
      .map((info) => [info.name, info]),
  );
  const names =
    name === undefined
      ? new Set([...savedNames(dir), ...active.keys()])
      : [name];
  const agents: AgentSummary[] = [];
  let last: AgentMeta["last"];
  for (const agentName of [...names].toSorted()) {
    const live = active.get(agentName);
    const saved = readMeta(dir, agentName);
    if (live) {
      last = saved && currentNativeLast(saved, live.threadId);
      agents.push({
        name: agentName,
        threadId: live.threadId,
        provider: live.provider ?? saved?.provider ?? CodingAgentProvider.CODEX,
        status: AgentStatus.RUNNING,
        cwd: live.cwd,
        startedAt: live.startedAt,
      });
    } else if (saved) {
      const session = await nativeCodingThread(context, saved);
      const isStreaming =
        session && session.claim.streamingState !== ThreadStreamingState.IDLE;
      const cachedLast = currentNativeLast(saved, session?.thread.id);
      last =
        session && !isStreaming && !cachedLast
          ? await readNativeLast(context.user.id, session.thread.id, saved)
          : cachedLast;
      agents.push({
        name: agentName,
        threadId: session?.thread.id ?? saved.threadId,
        provider: saved.provider ?? CodingAgentProvider.CODEX,
        status: isStreaming
          ? AgentStatus.RUNNING
          : (last?.status ?? AgentStatus.IDLE),
        cwd: saved.cwd,
        startedAt: saved.startedAt,
        finishedAt: isStreaming ? undefined : last?.finishedAt,
      });
    }
  }
  if (name === undefined) {
    return { agents };
  }
  if (!agents.length) {
    return missingAgent(name);
  }
  const lines = data.lines ?? 20;
  const saved = readMeta(dir, name);
  const tail =
    saved && lines > 0
      ? await nativeCodingTail(context, saved, lines)
      : undefined;
  return {
    agents,
    tail: tail ?? transcriptTail(dir, name, lines),
    ...(last?.message ? { lastMessage: last.message } : {}),
    ...(last?.error ? { lastError: last.error } : {}),
  };
}

// ── Unified Verbs Repository ───────────────────────────────────────────────────

export const CodingAgentRouteRepository = {
  run: dispatchCodingAgent,

  say: (
    params: CodingAgentRouteContext & { data: CodingAgentSayRequest },
  ): Promise<ResponseType<{ delivered: boolean; queued?: boolean }>> =>
    withContext(params, async (context) => {
      const { data } = params;
      const message = textOf(data.message, data.messageFile, "message");
      if (message instanceof AgentError) {
        return message;
      }
      const root = stateDir();
      let outcome: { queued?: boolean } | AgentError;
      if (await findRunning(root, data.name)) {
        outcome = await callAgent(
          root,
          data.name,
          "say",
          { message },
          sayReplySchema,
          context.user.id,
        );
      } else {
        const dir = nativeCodingState(root, context);
        const saved = readMeta(dir, data.name);
        if (!saved) {
          return missingAgent(data.name);
        }
        const session = await nativeCodingThread(context, saved);
        if (
          session &&
          session.claim.streamingState !== ThreadStreamingState.IDLE
        ) {
          outcome = await steerNativeCodingAgent({
            context,
            claim: session.claim,
            message,
            dir,
            name: data.name,
          });
        } else {
          queueAgentMessage(dir, data.name, message);
          outcome = { queued: true };
        }
      }
      return outcome instanceof AgentError
        ? outcome
        : outcome.queued
          ? { delivered: false, queued: true }
          : { delivered: true };
    }),

  interrupt: (
    params: CodingAgentRouteContext & { data: CodingAgentInterruptRequest },
  ): Promise<ResponseType<{ interrupted: boolean }>> =>
    withContext(params, async (context) => {
      const { name } = params.data;
      const root = stateDir();
      if (await findRunning(root, name)) {
        return callAgent(
          root,
          name,
          "interrupt",
          {},
          interruptedSchema,
          context.user.id,
        );
      }
      const saved = readMeta(nativeCodingState(root, context), name);
      return saved
        ? interruptNativeCodingAgent(context, saved)
        : missingAgent(name);
    }),

  list: (
    params: CodingAgentRouteContext & { data: CodingAgentListRequest },
  ): Promise<ResponseType<CodingAgentListResponse>> =>
    withContext(params, (context) =>
      listAgents(stateDir(), params.data, context),
    ),
};

// ── Main Dispatcher ────────────────────────────────────────────────────────────

function normalizeRequest(data: RunRequestOutput): RunRequestOutput {
  // Support `vibe coding-agent "Fix the login bug"` alongside
  // `vibe coding-agent fix-login --prompt="Fix the login bug"`:
  // when only the first positional arg (`name`) is passed and it is not a valid
  // short agent name (e.g. a prompt sentence with spaces), treat it as `prompt`.
  if (
    data.name &&
    !data.prompt?.trim() &&
    !data.promptFile?.trim() &&
    !isValidName(data.name)
  ) {
    return {
      ...data,
      name: undefined,
      prompt: data.name,
    };
  }
  return data;
}

export async function dispatchCodingAgent(
  params: CodingAgentRouteContext & {
    data: RunRequestOutput;
    cronTaskId?: string;
  },
): Promise<ResponseType<RunResponseOutput>> {
  const { logger, t, cronTaskId, toolExecutionContext } = params;
  const context = await nativeCodingContext(params);
  if (!context) {
    return fail({
      message: t("codingAgent.run.post.errors.unauthorized.title"),
      errorType: ErrorResponseTypes.UNAUTHORIZED,
    });
  }

  const data = normalizeRequest(params.data);
  if (data.name !== undefined && !isValidName(data.name)) {
    return agentFailure(t, new AgentError("invalid", "Invalid agent name."));
  }
  const prompt = textOf(data.prompt, data.promptFile, "task");
  if (prompt instanceof AgentError) {
    return agentFailure(t, prompt);
  }

  const saved = data.name
    ? readMeta(nativeCodingState(stateDir(), context), data.name)
    : undefined;
  const provider =
    data.provider ??
    saved?.provider ??
    (data.name ? CodingAgentProvider.CODEX : CodingAgentProvider.CLAUDE_CODE);

  if (
    (provider === CodingAgentProvider.OPEN_CODE ||
      (provider === CodingAgentProvider.CLAUDE_CODE &&
        (!data.name || data.interactiveMode))) &&
    (await usesVibeCoder(context.user.id))
  ) {
    return fail({
      message: t("codingAgent.run.post.errors.vibeCoderRedirect.title"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }

  // Claude Code reports back through a task. Without one, its result only
  // arrives when it runs in ai-stream.
  if (
    data.interactiveMode &&
    (provider !== CodingAgentProvider.CLAUDE_CODE ||
      toolExecutionContext.escalateToTask ||
      cronTaskId)
  ) {
    return openInteractiveAgent({
      data,
      provider,
      prompt,
      userId: context.user.id,
      logger,
      t,
      cronTaskId,
      toolExecutionContext,
    });
  }

  const model = nativeCodingModel(
    provider,
    data.model ||
      (data.fresh || saved?.provider !== provider ? undefined : saved?.model),
  );
  if (model instanceof AgentError) {
    return agentFailure(t, model);
  }
  const name =
    data.name ??
    (provider === CodingAgentProvider.CLAUDE_CODE
      ? undefined
      : automaticName(provider));
  return guard(t, () =>
    runNativeCodingAgent({ context, data, name, prompt, provider, model }),
  );
}
