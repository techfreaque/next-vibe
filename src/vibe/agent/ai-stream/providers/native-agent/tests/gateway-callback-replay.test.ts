/** Run with a migrated test database and Unix-socket access. The only CLI is the ACP replay. */
import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { and, eq } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { drainBackgroundWork } from "next-vibe/core/utils/background-work";
import { db } from "next-vibe/database";
import { endpoints as awaitTask } from "next-vibe/execute-tool/await-task/definition";
import {
  CallbackMode,
  CallbackModeDB,
  type CallbackModeValue,
} from "next-vibe/execute-tool/constants";
import { PendingCalls } from "next-vibe/execute-tool/repository/pending-calls";
import { leads } from "next-vibe/identity/lead/db";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles, users } from "next-vibe/identity/user/db";
import {
  clearLocalBroadcast,
  registerLocalBroadcast,
} from "next-vibe/realtime/core/local-broadcast";
import * as pubsub from "next-vibe/realtime/server/pubsub";
import { LocalPubSubAdapter } from "next-vibe/realtime/server/pubsub/local-adapter";
import { cronTaskExecutions, cronTasks } from "next-vibe/tasks/cron/db";
import { CronTaskStatus } from "next-vibe/tasks/enum";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { z } from "zod";

import { chatMessages, chatThreads } from "../../../../chat/db";
import { ThreadStreamingState } from "../../../../chat/enum";
import { chatSettings } from "../../../../chat/settings/db";
import { createE2EUser, seedThread } from "../../../../chat/testing/e2e-seed";
import { AntigravityRun } from "../../../../coding-agent/providers/antigravity/run";
import { CORTEX_MKDIR_ALIAS } from "../../../../cortex/constants";
import { cortexNodes } from "../../../../cortex/db";
import { CortexMkdirRepository } from "../../../../cortex/mkdir/repository";
import { agentEnv } from "../../../../env";
import { NO_SKILL_ID } from "../../../../skills/constants";
import { buildFavoriteConfig } from "../../../../skills/favorites/repository";
import { ChatModelId } from "../../../models";
import stream from "../../../stream/definition";
import { pinBalance } from "../../../stream/tests/helpers/balance";
import * as partsFixture from "../../../testing/claude-code-fixture-store";
import { seedFixtureThread } from "../../../testing/fixture-seed";
import { fixtures } from "../../../testing/fixtures.db";
import {
  connectGatewayFixture,
  GATEWAY_PEER,
  replayGatewayWire,
} from "./gateway-remote.fixture";

const rootFolderId = DefaultFolderId.PRIVATE;
const model = ChatModelId.NATIVE_AGY_NEON;
const fixture = join(import.meta.dir, "fake-agy-gateway.fixture.mjs");
const temp = mkdtempSync(join(tmpdir(), "vgr-"));
const previousWorkspace = agentEnv.NATIVE_AGENT_WORKSPACE_ROOT;
const previousEmbeddingKey = agentEnv.OPENROUTER_API_KEY;
const broadcast = new LocalPubSubAdapter();
const adapter = spyOn(pubsub, "getPubSubAdapter").mockReturnValue(broadcast);
const previous = {
  PCV_AGY_BIN: process.env["PCV_AGY_BIN"],
  VIBE_FIXTURE_REPLAY_ONLY: process.env["VIBE_FIXTURE_REPLAY_ONLY"],
};
const traceEntry = z
  .object({ event: z.string() })
  .and(z.record(z.string(), z.json()));
const dispatchReply = z.object({ taskId: z.string() });
const mkdirResult = z.object({
  responsePath: z.string(),
  created: z.boolean(),
});
const embeddedResult = z.union([
  mkdirResult,
  z.object({ result: mkdirResult }).transform(({ result }) => result),
]);

beforeAll(async (): Promise<void> => {
  const bundle = await Bun.build({
    entrypoints: [fixture],
    outdir: temp,
    target: "node",
    naming: "agy-gateway.mjs",
  });
  expect(bundle.success).toBe(true);
  const bin = join(temp, "agy");
  writeFileSync(
    bin,
    `#!/bin/sh\nVIBE_GATEWAY_TRACE="${temp}" exec node "${join(temp, "agy-gateway.mjs")}" "$@"\n`,
  );
  chmodSync(bin, 0o700);
  process.env["PCV_AGY_BIN"] = bin;
  process.env["VIBE_FIXTURE_REPLAY_ONLY"] = "1";
  agentEnv.NATIVE_AGENT_WORKSPACE_ROOT = temp;
  agentEnv.OPENROUTER_API_KEY = undefined;
  registerLocalBroadcast({
    broadcastToAll: (channel, event, data) =>
      broadcast.publish(channel, event, data),
    broadcastBatch: (events) => {
      for (const { channel, event, data } of events) {
        broadcast.publish(channel, event, data);
      }
    },
    isChannelLive: () => true,
    closeConnectorSocket: () => undefined,
  });
});

afterAll(async () => {
  clearLocalBroadcast();
  adapter.mockRestore();
  agentEnv.NATIVE_AGENT_WORKSPACE_ROOT = previousWorkspace;
  agentEnv.OPENROUTER_API_KEY = previousEmbeddingKey;
  for (const [key, value] of Object.entries(previous)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
  await Bun.spawn(["find", temp, "-depth", "-delete"]).exited;
});

async function fixtureAdmin(cleanups: Array<() => Promise<void>>) {
  const account = await createE2EUser(
    `gateway-${crypto.randomUUID()}@example.invalid`,
  );
  const user = {
    ...account.user,
    roles: [...account.user.roles, UserPermissionRole.ADMIN],
  };
  cleanups.push(async () => {
    await db.delete(userRoles).where(eq(userRoles.userId, user.id));
    await db.delete(users).where(eq(users.id, user.id));
    await db.delete(leads).where(eq(leads.id, user.leadId));
  });
  await db
    .insert(userRoles)
    .values({ userId: user.id, role: UserPermissionRole.ADMIN });
  // The fake ACP reports usage at turn end. Reserve enough for the native
  // estimate and the additional request after the gateway returns.
  await db
    .insert(chatSettings)
    .values({ userId: user.id, turnCreditLimit: 200 });
  return { ...account, user };
}

async function until<T>(
  read: () => Promise<T>,
  check: (value: T) => boolean,
  label: string,
): Promise<T> {
  const deadline = Date.now() + 10_000;
  for (;;) {
    const value = await read();
    if (check(value)) {
      return value;
    }
    if (Date.now() >= deadline) {
      return Promise.reject(
        new Error(
          `Gateway replay did not reach ${label}: ${JSON.stringify(value)}`,
        ),
      );
    }
    await Bun.sleep(20);
  }
}

function trace(threadId: string) {
  const path = join(temp, `${threadId}.ndjson`);
  return Bun.file(path)
    .exists()
    .then((exists) =>
      exists
        ? readFileSync(path, "utf8")
            .trim()
            .split("\n")
            .map((line) => traceEntry.parse(JSON.parse(line)))
        : [],
    );
}

it("declines terminal approval and grants only allow_once for the registered ACP gateway", async () => {
  const workspace = join(temp, "permission");
  mkdirSync(workspace);
  const gatewayName = "vibe0123456789ab";
  const cli = new AntigravityRun(
    workspace,
    {
      name: "permission",
      cwd: workspace,
      model: "fixture",
      prompt: "GATEWAY_PERMISSION_REPLAY",
      sandbox: "workspace-write",
    },
    () => undefined,
    "",
    undefined,
    undefined,
    {
      sandboxed: true,
      gatewayName,
      mcpServers: [
        { name: gatewayName, command: "fixture-unused", args: [], env: [] },
      ],
    },
  );
  try {
    await cli.start();
    expect(await cli.result()).toMatchObject({
      status: "completed",
      message: "GATEWAY_PERMISSION_OK",
    });
    expect(await trace("permission")).toEqual([
      { event: "boot", args: expect.arrayContaining(["acp", "--sandbox"]) },
      { event: "permission", outcome: { outcome: "cancelled" } },
      {
        event: "gateway-permission",
        outcome: { outcome: "selected", optionId: "once" },
      },
    ]);
  } finally {
    await cli.close();
  }
});

async function runCase(
  mode: CallbackModeValue,
  remote: boolean,
  deny = false,
): Promise<void> {
  const dispose: Array<() => Promise<void>> = [];
  const wire = replayGatewayWire();
  // Bypass only parts serialization. External fetches are still strict and the
  // real Antigravity provider launches the fake ACP executable for every turn.
  const replayParts = spyOn(
    partsFixture,
    "withPartsFixture",
  ).mockImplementation((_context, _model, produce) => produce());
  const runMkdir = CortexMkdirRepository.createDirectory;
  const allowAsyncWrite = Promise.withResolvers<void>();
  const delayWrite =
    mode === CallbackMode.DETACH || mode === CallbackMode.WAKE_UP;
  const path = `/documents/gateway-${crypto.randomUUID()}`;
  const writes: string[] = [];
  const mkdir = spyOn(
    CortexMkdirRepository,
    "createDirectory",
  ).mockImplementation(async (args) => {
    if (args.path === path) {
      writes.push(args.userId);
      if (delayWrite) {
        await allowAsyncWrite.promise;
      }
    }
    return await runMkdir(args);
  });
  try {
    const caller = await fixtureAdmin(dispose);
    const { user } = caller;
    await pinBalance(user, 500);
    const peer = remote
      ? await connectGatewayFixture({ caller: user, path, delayWrite, wire })
      : undefined;
    if (peer) {
      dispose.push(peer.close);
    }
    const threadId = await seedThread(caller, {
      rootFolderId,
      title: "Gateway replay",
    });
    dispose.push(async () => {
      await db.delete(fixtures).where(eq(fixtures.threadId, threadId));
      await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
    });
    await seedFixtureThread(
      threadId,
      `native-gateway-${remote ? "remote" : "local"}-${mode}${deny ? "-deny" : ""}`,
      false,
    );

    const forceApproval = mode === CallbackMode.APPROVE && !deny;
    const favoriteConfig = forceApproval
      ? buildFavoriteConfig({
          id: crypto.randomUUID(),
          skillId: NO_SKILL_ID,
          availableTools: [
            { toolId: CORTEX_MKDIR_ALIAS, requiresConfirmation: true },
          ],
        })
      : null;
    const call = {
      toolName: CORTEX_MKDIR_ALIAS,
      input: { path },
      callbackMode: forceApproval ? CallbackMode.WAIT : mode,
      ...(remote ? { instanceId: GATEWAY_PEER } : {}),
    };
    const prompt = `GATEWAY_REPLAY ${Buffer.from(JSON.stringify(call)).toString("base64url")}`;
    const context = makeHeadlessContext(undefined, threadId, "UTC");
    const state = async () => {
      const [row] = await db
        .select({ state: chatThreads.streamingState })
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId));
      return row?.state;
    };
    const messages = () =>
      db.select().from(chatMessages).where(eq(chatMessages.threadId, threadId));
    const directories = async () => [
      ...(await db
        .select({ owner: cortexNodes.userId })
        .from(cortexNodes)
        .where(eq(cortexNodes.path, path))),
      ...((await peer?.read())?.directories ?? []),
    ];
    const writesAcrossInstances = async () => [
      ...writes,
      ...((await peer?.read())?.writes ?? []),
    ];
    const executorId = peer?.userId ?? user.id;
    const send = async (
      data: Partial<typeof stream.POST.types.RequestOutput>,
    ) =>
      sendTestRequest({
        endpoint: stream.POST,
        data: stream.POST.requestSchema.parse({
          ...stream.POST.examples.requests.default,
          operation: "send",
          threadId,
          rootFolderId,
          model,
          favoriteConfig,
          skill: NO_SKILL_ID,
          executionContext: { mode: "local" },
          ...data,
        }),
        user,
        toolExecutionContext: context,
      });

    const started = await send({
      content: prompt,
      userMessageId: crypto.randomUUID(),
      parentMessageId: null,
    });
    expect(started).toMatchObject({ success: true });
    const events = await until(
      () => trace(threadId),
      (rows) =>
        rows.some(
          ({ event }) => event === "reply" || event === "fixture-error",
        ),
      "an MCP reply",
    );
    expect(events).toContainEqual({
      event: "boot",
      args: expect.arrayContaining(["acp", "--sandbox"]),
    });
    expect(events).toContainEqual({
      event: "permission",
      outcome: { outcome: "cancelled" },
    });
    expect(events).toContainEqual({
      event: "gateway-permission",
      outcome: { outcome: "selected", optionId: "once" },
    });
    expect(events).toContainEqual({
      event: "catalog",
      names: expect.arrayContaining(["execute-tool"]),
    });
    expect(
      events.find(({ event }) => event === "fixture-error"),
    ).toBeUndefined();
    const reply = events.find(({ event }) => event === "reply");
    expect(reply?.["isError"]).toBe(false);

    const initial = await until(
      messages,
      (rows) =>
        rows.some(({ metadata }) => Boolean(metadata?.toolCall?.result)),
      "a durable dispatch message",
    );
    const original = initial.find(
      ({ metadata }) => metadata?.toolCall?.toolName === "execute-tool",
    );
    const originalCall = original?.metadata?.toolCall;
    if (!original || !originalCall) {
      return Promise.reject(new Error("Missing gateway tool message"));
    }
    expect(originalCall.result).toEqual(reply?.["reply"]);

    if (mode === CallbackMode.APPROVE) {
      await until(
        state,
        (value) => value === ThreadStreamingState.IDLE,
        "a parked confirmation",
      );
      expect(originalCall).toMatchObject({
        waitingForConfirmation: true,
        isConfirmed: false,
      });
      expect(await directories()).toEqual([]);
      expect(await writesAcrossInstances()).toEqual([]);
      expect(wire.deliveries).toEqual([]);
      expect(await trace(threadId)).toContainEqual({ event: "cancel" });

      const confirmation = await send({
        content: "",
        userMessageId: null,
        parentMessageId: original.parentId,
        leafMessageId: original.id,
        toolConfirmations: [{ messageId: original.id, confirmed: !deny }],
      });
      expect(confirmation).toMatchObject({ success: true });
      const settled = await until(
        messages,
        (rows) =>
          rows.some(
            ({ id, metadata }) =>
              id === original.id &&
              metadata?.toolCall?.waitingForConfirmation === false &&
              (deny ||
                embeddedResult.safeParse(metadata.toolCall.result).success),
          ),
        "confirmation persistence",
      );
      const updated = settled.find(({ id }) => id === original.id)?.metadata
        ?.toolCall;
      expect(updated?.isConfirmed).toBe(!deny);
      expect(
        settled.filter(
          ({ metadata }) =>
            metadata?.toolCall?.toolCallId === originalCall.toolCallId,
        ),
      ).toHaveLength(1);
      if (!deny) {
        expect(embeddedResult.parse(updated?.result)).toEqual({
          responsePath: path,
          created: true,
        });
        await until(
          messages,
          (rows) =>
            rows.some(
              ({ content }) => content === "GATEWAY_RESUMED_WITH_RESULT",
            ),
          "continuation with the confirmed result",
        );
      }
    } else if (mode === CallbackMode.DETACH || mode === CallbackMode.WAKE_UP) {
      expect(originalCall.callbackMode).toBe(mode);
      const { taskId } = dispatchReply.parse(reply?.["reply"]);
      const readTaskOwner = async () =>
        peer
          ? (await peer.read(taskId)).taskOwner
          : (
              await db
                .select({ owner: cronTasks.userId })
                .from(cronTasks)
                .where(eq(cronTasks.id, taskId))
            )[0]?.owner;
      const taskOwner = await until(
        readTaskOwner,
        Boolean,
        "the executor-owned task",
      );
      expect(taskOwner).toBe(executorId);
      expect(await directories()).toEqual([]);
      await until(
        messages,
        (rows) => rows.some(({ content }) => content === "GATEWAY_DISPATCHED"),
        "the initial assistant reply",
      );
      await until(
        state,
        (value) => value !== ThreadStreamingState.STREAMING,
        "the dispatch turn to end",
      );
      allowAsyncWrite.resolve();
      peer?.release();
      const readHistory = async () =>
        peer
          ? (await peer.read(taskId)).history
          : (
              await db
                .select()
                .from(cronTaskExecutions)
                .where(
                  and(
                    eq(cronTaskExecutions.taskId, taskId),
                    eq(cronTaskExecutions.status, CronTaskStatus.COMPLETED),
                  ),
                )
            )[0]?.result;
      const history = await until(readHistory, Boolean, "durable task history");
      expect(embeddedResult.parse(history)).toEqual({
        responsePath: path,
        created: true,
      });

      if (mode === CallbackMode.DETACH) {
        if (peer) {
          await until(
            async () => ({
              pending: await PendingCalls.getReconciled(taskId),
              peer: await peer.read(taskId),
              wire: wire.deliveries,
            }),
            ({ pending }) => pending?.result?.status === "completed",
            "the peer's completion event",
          );
        }
        const awaited = await sendTestRequest({
          endpoint: awaitTask.POST,
          data: { taskId },
          user,
          toolExecutionContext: context,
        });
        expect(awaited).toMatchObject({
          success: true,
          data: { status: CronTaskStatus.COMPLETED, waiting: false },
        });
        expect(
          embeddedResult.parse(awaited.success ? awaited.data.result : null),
        ).toEqual({
          responsePath: path,
          created: true,
        });
      } else {
        const deferred = await until(
          messages,
          (rows) =>
            rows.some(
              ({ content }) => content === "GATEWAY_RESUMED_WITH_RESULT",
            ),
          "one wake-up with the deferred result",
        );
        const results = deferred.filter(
          ({ metadata }) =>
            metadata?.toolCall?.originalToolCallId === originalCall.toolCallId,
        );
        expect(results).toHaveLength(1);
        expect(
          embeddedResult.parse(results[0]?.metadata?.toolCall?.result),
        ).toEqual({
          responsePath: path,
          created: true,
        });
      }
      if (peer) {
        await until(
          () => peer.read(taskId),
          ({ events }) => events.includes("caller HTTP 200"),
          "the caller's successful HTTP acknowledgement of the result",
        );
      }
      const final = await messages();
      expect(
        final.find(({ id }) => id === original.id)?.metadata?.toolCall?.result,
      ).toEqual(originalCall.result);
      if (mode === CallbackMode.DETACH) {
        expect(
          final.filter(({ metadata }) => metadata?.toolCall?.isDeferred),
        ).toHaveLength(0);
      }
    } else {
      expect(originalCall.callbackMode).toBe(mode);
      expect(embeddedResult.parse(reply?.["reply"])).toEqual({
        responsePath: path,
        created: true,
      });
      if (mode === CallbackMode.WAIT) {
        await until(
          messages,
          (rows) =>
            rows.some(({ content }) => content === "GATEWAY_DISPATCHED"),
          "the assistant continuation",
        );
      } else {
        await until(
          () => trace(threadId),
          (rows) => rows.some(({ event }) => event === "cancel"),
          "the END_LOOP interrupt",
        );
      }
    }
    await until(
      state,
      (value) => value === ThreadStreamingState.IDLE,
      "the final idle thread",
    );
    if (peer) {
      expect(await drainBackgroundWork(10_000)).toBe(true);
      await wire.drain();
    }
    expect(await writesAcrossInstances()).toEqual(deny ? [] : [executorId]);
    expect(await directories()).toEqual(deny ? [] : [{ owner: executorId }]);
    if (mode === CallbackMode.END_LOOP) {
      expect(
        (await messages()).some(
          ({ content }) => content === "GATEWAY_DISPATCHED",
        ),
      ).toBe(false);
    }
    if (remote && !deny) {
      if (mode === CallbackMode.DETACH || mode === CallbackMode.WAKE_UP) {
        expect(wire.deliveries).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              destination: "peer",
              event: "tool-execute-request",
            }),
            expect.objectContaining({
              destination: "caller",
              event: "tool-execute-result",
            }),
          ]),
        );
      } else {
        expect(wire.deliveries).toContainEqual({
          destination: "peer",
          tool: CORTEX_MKDIR_ALIAS,
          event: undefined,
          confirmed: mode === CallbackMode.APPROVE,
        });
      }
    } else {
      expect(wire.deliveries).toEqual([]);
    }
    expect(wire.unexpected).toEqual([]);
    expect(wire.failures).toEqual([]);
  } finally {
    allowAsyncWrite.resolve();
    mkdir.mockRestore();
    replayParts.mockRestore();
    try {
      for (const cleanup of dispose.toReversed()) {
        await cleanup();
      }
    } finally {
      wire.restore();
    }
  }
}

for (const remote of [false, true]) {
  const location = remote ? "remote" : "local";
  for (const mode of CallbackModeDB) {
    it(`replays ${mode} through the Antigravity gateway and ${location} executor`, async () => {
      await runCase(mode, remote);
    }, 60_000);
  }
  it(`honors a denied explicit approval through the ${location} executor`, async () => {
    await runCase(CallbackMode.APPROVE, remote, true);
  }, 60_000);
}
