import { mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, expect, it, spyOn } from "bun:test";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { createCliBypassUser } from "next-vibe/platforms/cli/auth/cli-bypass-user";
import * as cliUser from "next-vibe/platforms/cli/auth/cli-user";

import { CreditUsageChannel } from "@/credits/usage-channel";
import { runWithCreditUsageChannel } from "@/credits/usage-channel-context";

import { ChatModelId } from "../../ai-stream/models";
import { nativeProgress } from "../../ai-stream/providers/native-agent/progress";
import * as control from "../../ai-stream/providers/native-agent/runtime/control";
import { readJournal } from "../../ai-stream/providers/native-agent/runtime/journal";
import { writeMeta } from "../../ai-stream/providers/native-agent/runtime/meta";
import {
  AgentError,
  type RunningInfo,
} from "../../ai-stream/providers/native-agent/runtime/types";
import { AiStreamRepository } from "../../ai-stream/repository";
import * as claims from "../../ai-stream/repository/core/native-chat-lifecycle/claim";
import * as steering from "../../ai-stream/repository/core/native-chat-lifecycle/steer";
import * as names from "../../ai-stream/run/names/repository";
import { scopedTranslation as streamTranslation } from "../../ai-stream/stream/i18n";
import { ThreadStreamingState } from "../../chat/enum";
import { isOwnerMetered } from "../../usage-meter/policy";
import codingEndpoints from "../definition";
import { CodingAgentProvider, Sandbox } from "../enum";
import { scopedTranslation } from "../i18n";
import * as nativeCompat from "../native-compat";
import { CodingAgentRouteRepository } from "../repository";

const { t } = scopedTranslation.scopedT(defaultLocale);
const logger = createEndpointLogger(false, defaultLocale);
const user = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.ADMIN],
} satisfies Parameters<typeof nativeCompat.nativeCodingContext>[0]["user"];
const savedEnv = {
  PCV_SUBAGENTS_HOME: process.env.PCV_SUBAGENTS_HOME,
  PCV_CODEX_BIN: process.env.PCV_CODEX_BIN,
  CODEX_MODEL: process.env.CODEX_MODEL,
  CODEX_EFFORT: process.env.CODEX_EFFORT,
  ANTHROPIC_MODEL: process.env.ANTHROPIC_MODEL,
};

function actor() {
  const toolExecutionContext = makeHeadlessContext(undefined, undefined, "UTC");
  return {
    user,
    locale: defaultLocale,
    logger,
    toolExecutionContext,
  };
}

type Live = { info: RunningInfo; handlers: control.ControlHandlers };
const live = new Map<string, Live>();
const named = new Map<string, string>();
let dir = "";

const runAi = spyOn(AiStreamRepository, "runAndWait");
const readNamed = spyOn(names, "readNamedThread");
const findRunning = spyOn(control, "findRunning");
const listRunning = spyOn(control, "listRunning");
const serveControl = spyOn(control, "serveControl");
const callAgent = spyOn(control, "callAgent");
const readTail = spyOn(nativeCompat, "nativeCodingTail");
const usesVibeCoder = spyOn(nativeCompat, "usesVibeCoder");

const reply = (threadId: string, text: string) =>
  success({
    text,
    threadId,
    lastAiMessageId: null,
    threadTitle: null,
    threadCreatedAt: null,
    promptTokens: 10,
    completionTokens: 2,
    creditCost: 0,
    preCallResults: [],
  });

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "coding-native-compat-"));
  process.env.PCV_SUBAGENTS_HOME = dir;
  delete process.env.CODEX_MODEL;
  delete process.env.CODEX_EFFORT;
  delete process.env.ANTHROPIC_MODEL;
  readNamed.mockResolvedValue(undefined);
  readTail.mockResolvedValue(undefined);
  usesVibeCoder.mockResolvedValue(false);
  findRunning.mockImplementation(async (_root, name) => live.get(name)?.info);
  listRunning.mockImplementation(async () =>
    [...live.values()].map(({ info }) => info),
  );
  serveControl.mockImplementation(async (_root, info, handlers) => {
    const running: RunningInfo = {
      ...info,
      token: "0".repeat(48),
      pid: process.pid,
      port: 1,
      startedAt: new Date().toISOString(),
    };
    live.set(info.name, { info: running, handlers });
    return {
      update: (threadId, cwd, provider) => {
        Object.assign(running, { threadId, cwd, provider });
      },
      close: async () => {
        live.delete(info.name);
      },
    };
  });
  callAgent.mockImplementation(
    async (_root, name, op, args, schema, ownerId) => {
      const running = live.get(name);
      if (
        !running ||
        (running.info.nativeOwnerId && running.info.nativeOwnerId !== ownerId)
      ) {
        return Promise.reject(new AgentError("not_found", "Not running"));
      }
      const value =
        op === "interrupt"
          ? { interrupted: await running.handlers.interrupt() }
          : ((await running.handlers.say(
              typeof args.message === "string" ? args.message : "",
            )) ?? {});
      return schema.parse(value);
    },
  );
  runAi.mockImplementation(async ({ data, toolExecutionContext }) => {
    const id =
      (data.name ? named.get(data.name) : undefined) ?? crypto.randomUUID();
    if (data.name) {
      named.set(data.name, id);
    }
    await toolExecutionContext.emitPartialToolResult?.({ threadId: id });
    return reply(id, `reply: ${data.prompt}`);
  });
});

afterEach(async () => {
  live.clear();
  named.clear();
  runAi.mockClear();
  readTail.mockClear();
  serveControl.mockClear();
  for (const [key, value] of Object.entries(savedEnv)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
  await Bun.spawn(["find", dir, "-depth", "-delete"]).exited;
});

const submit = (data: typeof codingEndpoints.POST.types.RequestInput) =>
  CodingAgentRouteRepository.run({
    ...actor(),
    data: codingEndpoints.POST.requestSchema.parse(data),
    t,
  });

it("runs in any folder the admin names, except credential folders", async () => {
  const run = (cwd: string) =>
    submit({
      name: "elsewhere",
      provider: CodingAgentProvider.CODEX,
      cwd,
      prompt: "Review this folder",
    });

  expect(await run(join(homedir(), ".ssh"))).toMatchObject({ success: false });
  expect(runAi).not.toHaveBeenCalled();

  expect(await run(dir)).toMatchObject({
    success: true,
    data: { status: "completed", output: "reply: Review this folder" },
  });
  expect(runAi.mock.calls.at(-1)?.[0].nativePolicy?.repository).toBe(
    realpathSync(dir),
  );
});

for (const [caller, context] of [
  ["an agent's own tool call", { callerToolCallId: "call-1" }],
  ["a scheduled task", { cronTaskId: "task-1" }],
] as const) {
  it(`sends a launch from ${caller} to ai-stream and lists it there`, async () => {
    const params = actor();
    Object.assign(params.toolExecutionContext, context);
    const result = await CodingAgentRouteRepository.run({
      ...params,
      data: codingEndpoints.POST.requestSchema.parse({
        name: "sub-agent",
        provider: CodingAgentProvider.CODEX,
        prompt: "Review the example",
      }),
      t,
    });
    expect(result).toMatchObject({ success: true });
    expect(runAi).toHaveBeenCalledTimes(1);
    expect(
      await CodingAgentRouteRepository.list({
        ...params,
        data: { name: "sub-agent", lines: 0 },
        t,
      }),
    ).toMatchObject({
      success: true,
      data: { lastMessage: "reply: Review the example" },
    });
  });
}

it("runs a local MCP launch as the account the CLI uses", async () => {
  const getCliUser = spyOn(cliUser, "getCliUser").mockResolvedValue(
    success(user),
  );
  try {
    const params = { ...actor(), user: createCliBypassUser() };
    expect((await nativeCompat.nativeCodingContext(params))?.user).toEqual(
      user,
    );

    getCliUser.mockResolvedValue(
      fail({
        message: t("codingAgent.run.post.errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      }),
    );
    expect(await nativeCompat.nativeCodingContext(params)).toBeUndefined();

    getCliUser.mockClear();
    params.toolExecutionContext.remoteHttpDispatch = true;
    expect(await nativeCompat.nativeCodingContext(params)).toBeUndefined();
    expect(getCliUser).not.toHaveBeenCalled();
  } finally {
    getCliUser.mockRestore();
  }
});

it("runs a launch from a connected instance as a local run of its owner", async () => {
  const params = actor();
  params.toolExecutionContext.remoteHttpDispatch = true;
  params.toolExecutionContext.remoteOriginInstanceId = "peer";
  const context = await nativeCompat.nativeCodingContext(params);
  expect(context?.user).toEqual(user);
  expect(context?.toolExecutionContext.remoteHttpDispatch).toBeUndefined();
  expect(context?.toolExecutionContext.remoteOriginInstanceId).toBeUndefined();

  params.toolExecutionContext.relayReceiver = true;
  expect(await nativeCompat.nativeCodingContext(params)).toBeUndefined();
});

for (const [provider, model] of [
  [CodingAgentProvider.CODEX, ChatModelId.NATIVE_CODEX_SOL],
  [CodingAgentProvider.ANTIGRAVITY, ChatModelId.NATIVE_AGY_HYDROGEN],
  [CodingAgentProvider.CLAUDE_CODE, ChatModelId.NATIVE_CLAUDE_SONNET],
] as const) {
  it(`sends ordinary ${provider} requests to ai-stream and preserves name, reply, tail and fresh`, async () => {
    const name = "work";
    const promptFile = join(dir, "brief.md");
    writeFileSync(promptFile, "Read this brief\nAssess the change");

    const original = await submit({
      provider,
      name,
      promptFile,
      taskTitle: "A named review",
    });
    expect(original).toMatchObject({
      success: true,
      data: {
        nameOut: name,
        status: "completed",
        output: "reply: Read this brief\nAssess the change",
      },
    });
    if (!original.success) {
      return;
    }
    expect(original.data.hint).toBeUndefined();
    expect(runAi.mock.calls[0]?.[0]).toMatchObject({
      data: {
        model,
        taskTitle: "A named review",
        prompt: "Read this brief\nAssess the change",
      },
      nativePolicy: { repository: process.cwd(), sandbox: "workspace-write" },
    });

    const resumed = await submit({ name, prompt: "Continue the review" });
    expect(resumed).toMatchObject({
      success: true,
      data: {
        threadId: original.data.threadId,
        output: "reply: Continue the review",
      },
    });
    expect(runAi.mock.calls[1]?.[0].data.name).toBe(
      runAi.mock.calls[0]?.[0].data.name,
    );
    const fresh = await submit({ name, fresh: true, prompt: "Start again" });
    expect(fresh).toMatchObject({
      success: true,
      data: { output: "reply: Start again" },
    });
    expect(fresh.success && fresh.data.threadId).not.toBe(
      original.data.threadId,
    );
    expect(runAi.mock.calls[2]?.[0].data.name).not.toBe(
      runAi.mock.calls[0]?.[0].data.name,
    );

    const listed = await CodingAgentRouteRepository.list({
      ...actor(),
      data: { name, lines: 0 },
      t,
    });
    expect(listed).toMatchObject({
      success: true,
      data: {
        lastMessage: "reply: Start again",
        tail: "",
        agents: [{ name, provider, status: "completed" }],
      },
    });
    expect(
      await CodingAgentRouteRepository.list({
        ...actor(),
        data: { name, lines: 1 },
        t,
      }),
    ).toMatchObject({
      success: true,
      data: { tail: "reply: Start again" },
    });
    expect(
      await CodingAgentRouteRepository.interrupt({
        ...actor(),
        data: { name },
        t,
      }),
    ).toMatchObject({
      success: true,
      data: { interrupted: false },
    });
  });
}

it("keeps an agent saved before the move readable and asks for --fresh", async () => {
  const name = "old-agent";
  writeMeta(nativeCompat.nativeCodingState(dir, { ...actor(), user }), name, {
    threadId: "provider-session",
    provider: CodingAgentProvider.CODEX,
    last: {
      status: "completed",
      finishedAt: new Date().toISOString(),
      message: "Earlier reply",
    },
  });
  const refused = await submit({ name, prompt: "Do another job" });
  expect(refused.success).toBe(false);
  expect(JSON.stringify(refused)).toContain("--fresh");
  expect(runAi).not.toHaveBeenCalled();
  expect(
    await CodingAgentRouteRepository.list({
      ...actor(),
      data: { name, lines: 0 },
      t,
    }),
  ).toMatchObject({ success: true, data: { lastMessage: "Earlier reply" } });
  expect(
    await submit({ name, fresh: true, prompt: "Do another job" }),
  ).toMatchObject({ success: true });
});

it("does not bill the wallet for an agent the admin starts from a connected instance", async () => {
  const metered: boolean[] = [];
  runAi.mockImplementation(async () => {
    metered.push(isOwnerMetered(user));
    return reply(crypto.randomUUID(), "Done");
  });
  await runWithCreditUsageChannel(
    {
      channel: CreditUsageChannel.REMOTE,
      remoteConnectionId: crypto.randomUUID(),
      remoteInstanceLabel: "peer",
    },
    async () => {
      expect(isOwnerMetered(user)).toBe(false);
      await submit({ provider: CodingAgentProvider.CODEX, prompt: "Work" });
    },
  );
  expect(metered).toEqual([true]);
});

it("shows what an agent does to coding-agent-follow while it works", async () => {
  runAi.mockImplementation(async ({ nativePolicy }) => {
    const report = nativeProgress(nativePolicy?.reportProgress);
    report?.({ type: "text-delta", blockId: "1", text: "Looking " });
    report?.({ type: "text-delta", blockId: "1", text: "around" });
    report?.({ type: "text-end", blockId: "1" });
    report?.({ type: "tool-start", callId: "a", tool: "command", input: {} });
    report?.({ type: "tool-end", callId: "a", output: "", isError: true });
    report?.({
      type: "tool-start",
      callId: "b",
      tool: "check",
      mcpServer: "vibe",
      input: {},
    });
    report?.({ type: "tool-end", callId: "b", output: "", isError: false });
    // Follow reads the feed while the turn is still running.
    expect(readJournal(dir, 0, "followed").events).toHaveLength(5);
    report?.({ type: "text-delta", blockId: "2", text: "Done" });
    report?.({ type: "text-end", blockId: "2" });
    return reply(crypto.randomUUID(), "Done");
  });
  await submit({
    name: "followed",
    provider: CodingAgentProvider.CODEX,
    prompt: "Work",
  });
  expect(
    readJournal(dir, 0, "followed").events.map(({ type, text }) => [
      type,
      text,
    ]),
  ).toEqual([
    ["start", null],
    ["message", "Looking around"],
    ["tool", "command"],
    ["tool", "command: failed"],
    ["tool", "vibe:check"],
    ["message", "Done"],
    ["completed", null],
  ]);
});

for (const provider of [
  CodingAgentProvider.CODEX,
  CodingAgentProvider.CLAUDE_CODE,
]) {
  it(`keeps a message to an idle ${provider} agent for its next turn`, async () => {
    const name = `${provider}-work`;
    await submit({ name, provider, prompt: "First turn" });
    // A sender that was cut off repeats the message: it must wait only once.
    for (let attempt = 0; attempt < 2; attempt++) {
      expect(
        await CodingAgentRouteRepository.say({
          ...actor(),
          data: { name, message: "Queued instruction" },
          t,
        }),
      ).toMatchObject({
        success: true,
        data: { delivered: false, queued: true },
      });
    }
    expect(runAi.mock.calls).toHaveLength(1);
    await submit({ name, prompt: "Second turn" });
    expect(
      runAi.mock.calls[1]?.[0].data.prompt?.split("Queued instruction"),
    ).toHaveLength(2);
    await submit({ name, prompt: "Third turn" });
    expect(runAi.mock.calls[2]?.[0].data.prompt).toBe("Third turn");
  });
}

for (const provider of [
  CodingAgentProvider.CODEX,
  CodingAgentProvider.CLAUDE_CODE,
]) {
  it(`gives a running ${provider} agent its messages during the turn`, async () => {
    const name = `${provider}-steered`;
    const readClaim = spyOn(claims, "readNativeClaim").mockResolvedValue({
      id: crypto.randomUUID(),
      userId: user.id,
      leadId: null,
      rootFolderId: DefaultFolderId.BACKGROUND,
      folderId: null,
      streamingState: ThreadStreamingState.STREAMING,
      streamingRunId: crypto.randomUUID(),
      originInstanceId: null,
      loopInstanceId: null,
    });
    // The first message comes before the turn can take one.
    const steer = spyOn(steering, "steerNativeChat")
      .mockResolvedValueOnce("queue")
      .mockResolvedValue("accepted");
    const say = (message: string) =>
      CodingAgentRouteRepository.say({
        ...actor(),
        data: { name, message },
        t,
      });
    try {
      runAi.mockImplementationOnce(async (run) => {
        const id = crypto.randomUUID();
        await run.toolExecutionContext.emitPartialToolResult?.({
          threadId: id,
        });
        expect(await say("Early")).toMatchObject({
          success: true,
          data: { delivered: false, queued: true },
        });
        run.nativePolicy?.reportProgress?.("tool", "Bash");
        while (steer.mock.calls.length < 2) {
          await Bun.sleep(5);
        }
        expect(await say("Later")).toMatchObject({
          success: true,
          data: { delivered: true },
        });
        return reply(id, "Done");
      });
      await submit({ name, provider, prompt: "First turn" });
      expect(steer.mock.calls.map(([call]) => call.intent.text)).toEqual([
        "Early",
        "Early",
        "Later",
      ]);
      await submit({ name, prompt: "Second turn" });
      expect(runAi.mock.lastCall?.[0].data.prompt).toBe("Second turn");
    } finally {
      steer.mockRestore();
      readClaim.mockRestore();
    }
  });
}

it("propagates native interrupt to the ai-stream abort signal", async () => {
  let entered = (): void => undefined;
  const started = new Promise<void>((resolve) => {
    entered = resolve;
  });
  runAi.mockImplementation(async ({ toolExecutionContext }) => {
    const id = crypto.randomUUID();
    await toolExecutionContext.emitPartialToolResult?.({ threadId: id });
    entered();
    await new Promise<void>((resolve) => {
      if (toolExecutionContext.abortSignal.aborted) {
        resolve();
      } else {
        toolExecutionContext.abortSignal.addEventListener(
          "abort",
          () => resolve(),
          { once: true },
        );
      }
    });
    return reply(id, "Partial reply");
  });
  const pending = submit({
    provider: CodingAgentProvider.CODEX,
    name: "interrupt-me",
    prompt: "Wait",
  });
  await started;
  expect(
    await CodingAgentRouteRepository.interrupt({
      ...actor(),
      data: { name: "interrupt-me" },
      t,
    }),
  ).toMatchObject({
    success: true,
    data: { interrupted: true },
  });
  expect(await pending).toMatchObject({
    success: true,
    data: { status: "interrupted", output: "Partial reply" },
  });
});

it("keeps configured Codex effort on the native path and persists supported overrides", async () => {
  const name = "codex-options";
  process.env.CODEX_EFFORT = "high";
  await submit({
    provider: CodingAgentProvider.CODEX,
    name,
    prompt: "Start work",
  });
  expect(runAi.mock.calls[0]?.[0].nativePolicy).toMatchObject({
    effort: "high",
    sandbox: "workspace-write",
  });
  expect(
    (
      await submit({
        name,
        prompt: "Review this",
        effort: "medium",
        sandbox: "read-only",
      })
    ).success,
  ).toBe(true);
  expect(runAi.mock.calls[1]?.[0].nativePolicy).toMatchObject({
    effort: "medium",
    sandbox: "read-only",
    network: "off",
  });
  await submit({ name, prompt: "Continue with the same policy" });
  expect(runAi.mock.calls[2]?.[0].nativePolicy).toMatchObject({
    effort: "medium",
    sandbox: "read-only",
    network: "off",
  });
});

it("rejects unsupported native provider modes before launching a turn", async () => {
  const rejected = await submit({
    provider: CodingAgentProvider.ANTIGRAVITY,
    name: "agy-readonly",
    prompt: "Review",
    sandbox: "read-only",
  });
  expect(rejected.success).toBe(false);
  expect(rejected.success ? "" : rejected.message).toContain(
    'does not support sandbox "read-only"',
  );
  expect(runAi).not.toHaveBeenCalled();
});

it("treats effort as a setting of the catalog model and keeps it over a resume", async () => {
  const provider = CodingAgentProvider.ANTIGRAVITY;
  const policy = (call: number) => runAi.mock.calls[call]?.[0].nativePolicy;
  const hydrogen = { model: "gemini-4-hydrogen-medium", effort: "medium" };
  await submit({ name: "effort", provider, prompt: "Start" });
  expect(policy(0)).toMatchObject(hydrogen);
  await submit({ name: "effort", prompt: "Continue" });
  expect(policy(1)).toMatchObject(hydrogen);
  expect(runAi.mock.calls[1]?.[0].data.model).toBe(
    ChatModelId.NATIVE_AGY_HYDROGEN,
  );
  await submit({
    name: "effort",
    prompt: "Another model",
    model: "claude-opus-5-5-high",
    effort: "medium",
  });
  expect(policy(2)).toMatchObject({
    model: "claude-opus-5-5-high",
    effort: "medium",
  });
  expect(runAi.mock.calls[2]?.[0].data.model).toBe(
    ChatModelId.NATIVE_AGY_CLAUDE_OPUS,
  );
  await submit({
    provider: CodingAgentProvider.CODEX,
    model: "gpt-6.2-sol-low",
    prompt: "Start",
  });
  expect(policy(3)).toMatchObject({ model: "gpt-6.2-sol", effort: "low" });
});

it("finds every provider's default model in the catalog", () => {
  for (const provider of [
    CodingAgentProvider.CODEX,
    CodingAgentProvider.ANTIGRAVITY,
    CodingAgentProvider.CLAUDE_CODE,
  ]) {
    expect(
      nativeCompat.nativeCodingModel(provider, undefined),
    ).not.toBeInstanceOf(AgentError);
  }
});

it("refuses a model the catalog does not have instead of leaving ai-stream", async () => {
  for (const provider of [
    CodingAgentProvider.CODEX,
    CodingAgentProvider.ANTIGRAVITY,
    CodingAgentProvider.CLAUDE_CODE,
  ]) {
    const refused = await submit({
      name: "unknown-model",
      provider,
      model: "retired-model-medium",
      prompt: "Start",
    });
    expect(refused.success ? "" : refused.message).toContain(
      'model "retired-model-medium". Available: ',
    );
  }
  expect(runAi).not.toHaveBeenCalled();
  expect(serveControl).not.toHaveBeenCalled();
});

it("uses native Codex for a new name with no provider", async () => {
  const result = await submit({ name: "default-named", prompt: "Review this" });
  expect(result).toMatchObject({
    success: true,
    data: { nameOut: "default-named", output: "reply: Review this" },
  });
  expect(runAi.mock.calls[0]?.[0].data.model).toBe(
    ChatModelId.NATIVE_CODEX_SOL,
  );
});

it("preserves unnamed response and list visibility for all three providers", async () => {
  for (const [provider, model] of [
    [CodingAgentProvider.CODEX, ChatModelId.NATIVE_CODEX_SOL],
    [CodingAgentProvider.ANTIGRAVITY, ChatModelId.NATIVE_AGY_HYDROGEN],
  ] as const) {
    const result = await submit({ provider, prompt: "Review the example" });
    expect(result).toMatchObject({
      success: true,
      data: { output: "reply: Review the example", status: "completed" },
    });
    if (result.success) {
      expect(result.data.nameOut).toStartWith(`${provider}-`);
    }
    expect(runAi.mock.lastCall?.[0].data.model).toBe(model);
  }

  const claude = await submit({ name: "Review the example" });
  expect(claude).toMatchObject({
    success: true,
    data: { output: "reply: Review the example" },
  });
  if (claude.success) {
    expect(Object.keys(claude.data).toSorted()).toEqual([
      "durationMs",
      "output",
    ]);
  }
  expect(runAi.mock.lastCall?.[0].data).toMatchObject({
    model: ChatModelId.NATIVE_CLAUDE_SONNET,
    name: undefined,
  });
  const result = await CodingAgentRouteRepository.list({
    ...actor(),
    data: {},
    t,
  });
  expect(
    result.success &&
      result.data.agents.map((entry) => entry.provider).toSorted(),
  ).toEqual([CodingAgentProvider.ANTIGRAVITY, CodingAgentProvider.CODEX]);
});

it("uses saved chat events for a named native tail and skips them at lines=0", async () => {
  const name = "saved-events";
  await submit({ name, prompt: "Review the example" });
  readTail.mockResolvedValue("- native:codex:command");
  const result = await CodingAgentRouteRepository.list({
    ...actor(),
    data: { name, lines: 1 },
    t,
  });
  expect(result).toMatchObject({
    success: true,
    data: {
      tail: "- native:codex:command",
      lastMessage: "reply: Review the example",
    },
  });
  expect(readTail.mock.calls[0]?.[2]).toBe(1);
  const last = await CodingAgentRouteRepository.list({
    ...actor(),
    data: { name, lines: 0 },
    t,
  });
  expect(last).toMatchObject({
    success: true,
    data: { tail: "", lastMessage: "reply: Review the example" },
  });
  expect(readTail).toHaveBeenCalledTimes(1);
});

it("keeps explicit Antigravity full access on native ai-stream", async () => {
  expect(
    await submit({
      name: "full-access",
      provider: CodingAgentProvider.ANTIGRAVITY,
      sandbox: Sandbox.FULL_ACCESS,
      prompt: "Check the synthetic workspace",
    }),
  ).toMatchObject({ success: true });
  expect(runAi.mock.calls[0]?.[0].nativePolicy).toMatchObject({
    cli: "agy",
    sandbox: "danger-full-access",
    network: "on",
    networkEnforced: false,
  });
});

it("records a denied Antigravity turn in list and rejects an empty success", async () => {
  const provider = CodingAgentProvider.ANTIGRAVITY;
  const denied = streamTranslation
    .scopedT(defaultLocale)
    .t("errors.antigravityToolPermissionDenied");
  runAi.mockResolvedValueOnce(
    fail({
      message: denied,
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    }),
  );
  expect(
    await submit({
      name: "denied-tool",
      provider,
      prompt: "Check the workspace",
    }),
  ).toMatchObject({ success: false });
  expect(
    await CodingAgentRouteRepository.list({
      ...actor(),
      data: { name: "denied-tool", lines: 0 },
      t,
    }),
  ).toMatchObject({
    success: true,
    data: { agents: [{ status: "failed" }], lastError: denied },
  });

  runAi.mockResolvedValueOnce(reply(crypto.randomUUID(), "  "));
  expect(
    await submit({
      name: "empty-tool",
      provider,
      prompt: "Run the synthetic tool",
    }),
  ).toMatchObject({ success: false });
  expect(
    await CodingAgentRouteRepository.list({
      ...actor(),
      data: { name: "empty-tool", lines: 0 },
      t,
    }),
  ).toMatchObject({
    success: true,
    data: {
      agents: [{ status: "failed" }],
      lastError: streamTranslation
        .scopedT(defaultLocale)
        .t("errors.noResponse"),
    },
  });
});

it("preserves typed runAndWait errorType (usage-policy 402, forbidden 403, conflict 409) instead of returning 500", async () => {
  const pacingMessage = t("codingAgent.run.post.errors.detail", {
    detail:
      "GPT-6.2 Sol (Codex) Weekly quota is ahead of pace (3% used vs 2.9% target).",
  });
  runAi.mockResolvedValueOnce(
    fail({
      message: pacingMessage,
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    }),
  );
  const pacingResult = await submit({
    name: "pacing-refusal",
    provider: CodingAgentProvider.CODEX,
    prompt: "Resume the pass",
  });
  expect(pacingResult).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
  });
  expect(!pacingResult.success && pacingResult.message).toContain(
    "Weekly quota is ahead of pace",
  );

  runAi.mockResolvedValueOnce(
    fail({
      message: t("codingAgent.run.post.errors.conflict.description"),
      errorType: ErrorResponseTypes.CONFLICT,
    }),
  );
  const conflictResult = await submit({
    name: "conflict-refusal",
    provider: CodingAgentProvider.CODEX,
    prompt: "Resume the pass",
  });
  expect(conflictResult).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
  });

  runAi.mockResolvedValueOnce(
    fail({
      message: t("codingAgent.run.post.errors.forbidden.description"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    }),
  );
  const forbiddenResult = await submit({
    name: "forbidden-refusal",
    provider: CodingAgentProvider.CODEX,
    prompt: "Resume the pass",
  });
  expect(forbiddenResult).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
});
