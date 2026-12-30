/** Run with a migrated test database and Unix-socket access. The only CLI is the ACP replay. */
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";

import { afterAll, afterEach, beforeAll, expect, it, spyOn } from "bun:test";
import { and, eq } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { drainBackgroundWork } from "next-vibe/core/utils/background-work";
import { db } from "next-vibe/database";
import { scopedTranslation as migrationTranslation } from "next-vibe/database/migrate/i18n";
import { DatabaseMigrationRepository } from "next-vibe/database/migrate/repository";
import { VibeMode } from "next-vibe/env/env-util";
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
import { createEndpointLogger } from "next-vibe/logger/server";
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

import { toLedgerCredits } from "@/credits/precision";
import { listedSpendable } from "@/credits/spendable";
import { FEATURE_COSTS } from "@/products/repository-client";

import { chatMessages, chatThreads } from "../../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../../chat/enum";
import { chatSettings } from "../../../../chat/settings/db";
import { createE2EUser, seedThread } from "../../../../chat/testing/e2e-seed";
import { CORTEX_MKDIR_ALIAS } from "../../../../cortex/constants";
import { cortexNodes } from "../../../../cortex/db";
import { CortexMkdirRepository } from "../../../../cortex/mkdir/repository";
import { agentEnv } from "../../../../env";
import { FETCH_URL_ALIAS } from "../../../../tools/fetch-url-content/constants";
import { FetchUrlContentRepository } from "../../../../tools/fetch-url-content/repository";
import {
  calculateTokenCostUsd,
  getFreeTierCreditRatio,
} from "../../../../models/models";
import { NO_SKILL_ID } from "../../../../skills/constants";
import { buildFavoriteConfig } from "../../../../skills/favorites/repository";
import cancel from "../../../cancel/definition";
import { ChatModelId, getChatModelById } from "../../../models";
import { AbortReason, isStreamAbort } from "../../../repository/run-state/constants";
import { AbortControllerSetup } from "../../../repository/run-state/stream";
import { activeAiWork } from "../../../repository/run-state/active-loops";
import stream from "../../../stream/definition";
import { pinBalance } from "../../../stream/tests/helpers/balance";
import * as partsFixture from "../../../testing/claude-code-fixture-store";
import { seedFixtureThread } from "../../../testing/fixture-seed";
import { fixtures } from "../../../testing/fixtures.db";
import { AntigravityRun } from "../antigravity/run";
import { resolveClaudeExecutable } from "../claude/executable";
import * as nativeHistory from "../structured-history";
import { installGatewayCliFixture } from "./gateway-cli.fixture";
import {
  acpObservation,
  captureModel,
  type GatewayRecording,
  gatewayRecording,
  gatewayRecordingCase,
  observeGatewayRecording,
  recordingName,
  recordingPath,
} from "./gateway-recording";
import {
  connectGatewayFixture,
  GATEWAY_PEER,
  replayGatewayWire,
} from "./gateway-remote.fixture";
import {
  readGatewayWallet,
  readOwnerUsage,
  syntheticFetchResult,
  syntheticFetchUrl,
} from "./gateway-wallet.fixture";
import { replayOnRecordedModel } from "./recorded-model.fixture";
import { isolateNativeIndexing, isolateNativeQuota } from "./replay-user";
import { trackNativeTestWorkers } from "./worker-lifetime.fixture";

const rootFolderId = DefaultFolderId.PRIVATE;
const model = ChatModelId.NATIVE_AGY_NEON;
const restoreModelSuccessor = replayOnRecordedModel(model);
const fixture = join(import.meta.dir, "fake-agy-gateway.fixture.mjs");
const temp = mkdtempSync(join(tmpdir(), "vgr-"));
const stopWorkers = trackNativeTestWorkers(temp);
const previousWorkspace = agentEnv.NATIVE_AGENT_WORKSPACE_ROOT;
const previousEmbeddingKey = agentEnv.OPENROUTER_API_KEY;
const previousMode = coreEnv.NEXT_PUBLIC_VIBE_MODE;
const broadcast = new LocalPubSubAdapter();
const adapter = spyOn(pubsub, "getPubSubAdapter").mockReturnValue(broadcast);
const previous = {
  PATH: process.env["PATH"],
  VIBE_FIXTURE_REPLAY_ONLY: process.env["VIBE_FIXTURE_REPLAY_ONLY"],
};
const captureSelection = process.env["VIBE_NATIVE_GATEWAY_CAPTURE"];
const capture = captureSelection
  ? gatewayRecordingCase.parse(JSON.parse(captureSelection))
  : undefined;
const captureAbort = process.env["VIBE_NATIVE_GATEWAY_CAPTURE_ABORT"] === "1";
const cancelAtMcp = process.env["VIBE_NATIVE_GATEWAY_CANCEL_AT_MCP"] === "1";
const cancelAtAcp = cancelAtMcp && capture?.cli === "agy";
const captureDir = process.env["VIBE_NATIVE_GATEWAY_CAPTURE_DIR"];
let agyCaptureBin: string | undefined;
let acpTracePath: string | undefined;
let fixtureBin: string | undefined;
let fixtureLaunch: ReturnType<typeof installGatewayCliFixture> | undefined;
const replayFile = process.env["VIBE_NATIVE_GATEWAY_REPLAY_FILE"];
const recording = replayFile
  ? gatewayRecording.parse(JSON.parse(readFileSync(replayFile, "utf8")))
  : undefined;
const recordingDirectory = join(import.meta.dir, "gateway-recordings");
const replayRecordings = capture
  ? []
  : recording
    ? [recording]
    : [...new Bun.Glob("*.json").scanSync(recordingDirectory)]
        .sort()
        .map((file) =>
          gatewayRecording.parse(
            JSON.parse(readFileSync(join(recordingDirectory, file), "utf8")),
          ),
        );
const testDatabase = process.env["VIBE_NATIVE_GATEWAY_DB"];
const logger = createEndpointLogger(false, defaultLocale);
const replayParts = spyOn(partsFixture, "withPartsFixture").mockImplementation(
  (_context, _model, produce) => produce(),
);
isolateNativeIndexing();
isolateNativeQuota();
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
  if (captureAbort) {
    expect(capture).toMatchObject({
      mode: CallbackMode.WAIT,
      remote: false,
      deny: false,
    });
  }
  if (cancelAtMcp) {
    expect(captureAbort).toBe(true);
  }
  if (capture || recording || testDatabase) {
    expect(testDatabase).toMatch(/^\/tmp\/vgr-db-[a-zA-Z0-9]+$/);
    expect(new URL(process.env["DATABASE_URL"] ?? "").href).toBe(
      new URL(`file:${testDatabase}/db`).href,
    );
    const migrated = await DatabaseMigrationRepository.runMigrations(
      migrationTranslation.scopedT(defaultLocale).t,
      logger,
    );
    expect(migrated.success).toBe(true);
  }
  if (capture) {
    expect(recording).toBeUndefined();
    expect(captureDir).toMatch(/^\/tmp\/vgr-capture-[a-zA-Z0-9]+$/);
    expect(statSync(captureDir ?? "").mode & 0o077).toBe(0);
    expect(agentEnv.NATIVE_AGENT_REPO_SCOPES ?? "").toBe("");
    if (capture.cli === "agy") {
      const agy = Bun.which("agy");
      const node = Bun.which("node");
      if (!agy || !node) {
        return Promise.reject(
          new Error("Antigravity capture requires both agy and Node on PATH"),
        );
      }
      agyCaptureBin = agy;
      const acpCapture = join(
        import.meta.dir,
        "gateway-acp-capture.fixture.ts",
      );
      const bundle = await Bun.build({
        entrypoints: [acpCapture],
        outdir: temp,
        target: "node",
        naming: "agy-acp-capture.mjs",
      });
      expect(bundle.success).toBe(true);
      acpTracePath = join(
        captureDir ?? "",
        `${recordingName(capture)}.acp.ndjson`,
      );
      const argv = [
        node,
        join(temp, "agy-acp-capture.mjs"),
        agy,
        acpTracePath,
        ...(cancelAtAcp ? ["--park-acp-permission"] : []),
      ]
        .map((arg) => `'${arg.replaceAll("'", "'\\''")}'`)
        .join(" ");
      const bin = join(temp, "agy");
      writeFileSync(bin, `#!/bin/sh\nexec ${argv} "$@"\n`, { mode: 0o700 });
      process.env["PATH"] = [temp, previous.PATH]
        .filter(Boolean)
        .join(delimiter);
      fixtureLaunch = installGatewayCliFixture(bin);
    }
  } else {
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
    // Keep PATH resolution aligned with the explicit child override.
    process.env["PATH"] = [temp, previous.PATH].filter(Boolean).join(delimiter);
    expect(Bun.which("agy", { PATH: process.env["PATH"] })).toBe(bin);
    fixtureBin = bin;
    fixtureLaunch = installGatewayCliFixture(bin);
  }
  process.env["VIBE_FIXTURE_REPLAY_ONLY"] = "1";
  // Cloud mode, as hosted. Since db68852807 a local admin is metered in any
  // mode, so these admin accounts assert the owner ledger, not debits.
  coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.CLOUD;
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

afterEach(stopWorkers);
afterAll(async () => {
  await stopWorkers();
  restoreModelSuccessor();
  clearLocalBroadcast();
  adapter.mockRestore();
  replayParts.mockRestore();
  fixtureLaunch?.restore();
  agentEnv.NATIVE_AGENT_WORKSPACE_ROOT = previousWorkspace;
  agentEnv.OPENROUTER_API_KEY = previousEmbeddingKey;
  coreEnv.NEXT_PUBLIC_VIBE_MODE = previousMode;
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
  const deadline = Date.now() + (capture ? 60_000 : 10_000);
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

async function waitForGatewayTurnToFinish(threadId: string): Promise<void> {
  // The thread becomes idle before the run schedules revival sync. Keep the
  // peer and wire tap alive until finalization and the sync it spawned finish.
  await until(
    async () => activeAiWork().runs.filter((run) => run.threadId === threadId),
    (runs) => runs.length === 0,
    "gateway turn finalization",
  );
  // A busy machine needs more than ten seconds for the last sync.
  expect(await drainBackgroundWork(60_000)).toBe(true);
}

function trace(threadId: string) {
  const path = join(temp, `${threadId}.ndjson`);
  return Bun.file(path)
    .exists()
    .then((exists) =>
      exists
        ? // The fake CLI may be writing right now: read finished lines only.
          readFileSync(path, "utf8")
            .split("\n")
            .slice(0, -1)
            .map((line) => traceEntry.parse(JSON.parse(line)))
        : [],
    );
}

it.skipIf(Boolean(capture || recording))(
  "declines terminal approval and grants only allow_once for the registered ACP gateway",
  async () => {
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
      {
        sandboxed: true,
        ...(fixtureBin && { bin: fixtureBin }),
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
  },
);

async function runCase(
  mode: CallbackModeValue,
  remote: boolean,
  deny = false,
  replay?: GatewayRecording,
): Promise<void> {
  const dispose: Array<() => Promise<void>> = [];
  let stopCapture: (() => Promise<void>) | undefined;
  const wire = replayGatewayWire();
  const live = capture && observeGatewayRecording(capture);
  // Keep the paid CLI prompt independent of the installation's persona, paths,
  // and memory. The native provider and the private gateway still run normally.
  const turnContext =
    capture && spyOn(nativeHistory, "nativeTurnContext").mockReturnValue("");
  const system =
    capture &&
    spyOn(nativeHistory, "nativeSystemPrompt").mockReturnValue(
      "Run the single Vibe MCP execute-tool call requested by the user. Use no other tools. After the call, reply exactly GATEWAY_DISPATCHED. When resuming with that call's result and no new user instruction, reply exactly GATEWAY_RESUMED_WITH_RESULT without calling tools. If permission is denied, acknowledge the denial and stop without calling tools.",
    );
  const runMkdir = CortexMkdirRepository.createDirectory;
  const allowAsyncWrite = Promise.withResolvers<void>();
  const delayWrite =
    mode === CallbackMode.DETACH || mode === CallbackMode.WAKE_UP;
  const path =
    capture || replay
      ? recordingPath
      : `/documents/gateway-${crypto.randomUUID()}`;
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
    const favoriteConfig =
      forceApproval || capture || replay || mode === CallbackMode.WAKE_UP
        ? buildFavoriteConfig({
            id: crypto.randomUUID(),
            skillId: NO_SKILL_ID,
            availableTools: [
              {
                toolId: CORTEX_MKDIR_ALIAS,
                requiresConfirmation: forceApproval,
              },
            ],
          })
        : null;
    const call = replay?.request.params.arguments ?? {
      toolName: CORTEX_MKDIR_ALIAS,
      input: { path },
      callbackMode: forceApproval ? CallbackMode.WAIT : mode,
      ...(remote ? { instanceId: GATEWAY_PEER } : {}),
    };
    const prompt = capture
      ? [
          `Call the Vibe MCP tool execute-tool exactly once with these JSON arguments: ${JSON.stringify(call)}. Use only this MCP tool.`,
          mode === CallbackMode.WAKE_UP || mode === CallbackMode.APPROVE
            ? "For the initial dispatch acknowledgment, reply GATEWAY_DISPATCHED. When the completed directory result arrives in the resumed conversation, reply exactly GATEWAY_RESUMED_WITH_RESULT without calling any tools."
            : "If the result returns, reply exactly GATEWAY_DISPATCHED.",
        ].join(" ")
      : `GATEWAY_REPLAY ${Buffer.from(
          JSON.stringify({
            ...call,
            ...(replay && { mcpRequestId: replay.request.id }),
          }),
        ).toString("base64url")}`;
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
    if (capture) {
      stopCapture = async () => {
        if ((await state()) === ThreadStreamingState.IDLE) {
          return;
        }
        peer?.release();
        const stopped = await sendTestRequest({
          endpoint: cancel.POST,
          data: { threadId },
          user,
          toolExecutionContext: context,
        });
        expect(stopped.success).toBe(true);
        await until(
          state,
          (value) => value === ThreadStreamingState.IDLE,
          "the live capture to shut down before detaching its allowlist",
        );
      };
    }
    const directories = async () => [
      ...(await db
        .select({ owner: cortexNodes.userId })
        .from(cortexNodes)
        // Recorded cases share one path; count only this case's caller.
        .where(
          and(eq(cortexNodes.path, path), eq(cortexNodes.userId, user.id)),
        )),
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
          model: capture ? captureModel[capture.cli] : model,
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
    const events = live
      ? (
          await until(
            () =>
              Promise.resolve({
                replies: live.replies,
                refused: live.unexpectedCalls,
                terminal: live.terminal,
              }),
            ({ replies, refused, terminal }) =>
              replies.length > 0 || refused.length > 0 || terminal.length > 0,
            "a live MCP reply",
          )
        ).replies
      : await until(
          () => trace(threadId),
          (rows) =>
            rows.some(
              ({ event }) => event === "reply" || event === "fixture-error",
            ),
          "an MCP replay reply",
        );
    expect(live?.unexpectedCalls ?? []).toEqual([]);
    if (live) {
      expect(
        live.replies,
        `Expected a live MCP reply. Gateway methods: ${JSON.stringify(live.methods)}. Native terminal states: ${JSON.stringify(live.terminal)}.`,
      ).toHaveLength(1);
    }
    if (!live) {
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
    }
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
      if (!live) {
        expect(await trace(threadId)).toContainEqual({ event: "cancel" });
      }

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
      } else if (!live) {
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
    await waitForGatewayTurnToFinish(threadId);
    await wire.drain();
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
    if (capture && live && captureDir) {
      expect(live.requests).toHaveLength(1);
      expect(live.unexpectedCalls).toEqual([]);
      const bin =
        capture.cli === "codex"
          ? (process.env["PCV_CODEX_BIN"] ?? Bun.which("codex"))
          : capture.cli === "agy"
            ? agyCaptureBin
            : resolveClaudeExecutable();
      expect(bin).toBeTruthy();
      const version = Bun.spawnSync([bin ?? "", "--version"], {
        env: { PATH: process.env["PATH"] ?? "" },
        stderr: "ignore",
      });
      expect(version.success).toBe(true);
      live.write(
        capture,
        /\d+\.\d+\.\d+/.exec(version.stdout.toString())?.[0] ?? "",
        captureDir,
        acpTracePath ? readFileSync(acpTracePath, "utf8") : undefined,
      );
    }
  } finally {
    allowAsyncWrite.resolve();
    await stopCapture?.();
    mkdir.mockRestore();
    live?.restore();
    system?.mockRestore();
    turnContext?.mockRestore();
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
    it.skipIf(Boolean(capture || recording))(
      `replays ${mode} through the Antigravity gateway and ${location} executor`,
      async () => {
        await runCase(mode, remote);
      },
      60_000,
    );
  }
  it.skipIf(Boolean(capture || recording))(
    `honors a denied explicit approval through the ${location} executor`,
    async () => {
      await runCase(CallbackMode.APPROVE, remote, true);
    },
    60_000,
  );
}

if (capture && !captureAbort) {
  it(`records real MCP traffic for ${recordingName(capture)}`, async () => {
    await runCase(capture.mode, capture.remote, capture.deny);
  }, 180_000);
}

for (const replay of replayRecordings) {
  it(`replays recorded MCP traffic for ${recordingName(replay)}`, async () => {
    await runCase(replay.mode, replay.remote, replay.deny, replay);
  }, 60_000);
}

async function seedSyntheticReplay(
  dispose: Array<() => Promise<void>>,
  prefix: string,
  replayModel: ChatModelId = model,
) {
  const caller = await fixtureAdmin(dispose);
  const { user } = caller;
  await pinBalance(user, 500);
  const threadId = await seedThread(caller, {
    rootFolderId,
    title: "Native gateway replay",
  });
  dispose.push(async () => {
    await db.delete(fixtures).where(eq(fixtures.threadId, threadId));
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  });
  await seedFixtureThread(threadId, prefix, false);
  const toolExecutionContext = makeHeadlessContext(undefined, threadId, "UTC");
  const state = async () =>
    (
      await db
        .select({ state: chatThreads.streamingState })
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId))
    )[0]?.state;
  return {
    user,
    threadId,
    toolExecutionContext,
    messages: () =>
      db.select().from(chatMessages).where(eq(chatMessages.threadId, threadId)),
    state,
    idle: async () => {
      await until(
        state,
        (state) => state === ThreadStreamingState.IDLE,
        "the synthetic replay thread to settle",
      );
      await waitForGatewayTurnToFinish(threadId);
    },
    start: async (content: string, toolId?: string) =>
      sendTestRequest({
        endpoint: stream.POST,
        data: stream.POST.requestSchema.parse({
          ...stream.POST.examples.requests.default,
          operation: "send",
          threadId,
          rootFolderId,
          model: replayModel,
          content,
          userMessageId: crypto.randomUUID(),
          parentMessageId: null,
          skill: NO_SKILL_ID,
          favoriteConfig: toolId
            ? buildFavoriteConfig({
                id: crypto.randomUUID(),
                skillId: NO_SKILL_ID,
                availableTools: [{ toolId, requiresConfirmation: false }],
              })
            : null,
          executionContext: { mode: "local" },
        }),
        user,
        toolExecutionContext,
      }),
  };
}

function readAcpTrace() {
  const path = acpTracePath;
  return path
    ? readFileSync(path, "utf8")
        .split("\n")
        .filter(Boolean)
        .map((line) => acpObservation.parse(JSON.parse(line)))
    : [];
}

for (const remote of [false, true]) {
  it.skipIf(Boolean(capture || recording))(
    `bills the model and paid WAIT route in the ${remote ? "remote" : "local"} executor wallets`,
    async () => {
      const dispose: Array<() => Promise<void>> = [];
      const wire = replayGatewayWire();
      const fetch = spyOn(
        FetchUrlContentRepository,
        "fetchUrl",
      ).mockImplementation(syntheticFetchResult);
      try {
        const run = await seedSyntheticReplay(
          dispose,
          `native-gateway-paid-${remote ? "remote" : "local"}`,
        );
        const peer = remote
          ? await connectGatewayFixture({
              caller: run.user,
              path: recordingPath,
              delayWrite: false,
              paidFetch: true,
              wire,
            })
          : undefined;
        if (peer) {
          dispose.push(peer.close);
        }
        const before = await readGatewayWallet(run.user);
        const peerBefore = (await peer?.read())?.wallet;
        const args = {
          toolName: FETCH_URL_ALIAS,
          input: { url: syntheticFetchUrl },
          callbackMode: CallbackMode.WAIT,
          ...(remote && { instanceId: GATEWAY_PEER }),
        };
        const started = await run.start(
          `GATEWAY_REPLAY ${Buffer.from(JSON.stringify(args)).toString("base64url")}`,
          FETCH_URL_ALIAS,
        );
        expect(started.success).toBe(true);
        const rows = await until(
          run.messages,
          (messages) =>
            messages.some(({ content }) => content === "GATEWAY_DISPATCHED"),
          "the paid WAIT continuation",
        );
        expect(
          rows.some(
            ({ metadata }) =>
              metadata?.toolCall?.toolName === "execute-tool" &&
              metadata.toolCall.result !== undefined,
          ),
        ).toBe(true);
        expect(
          (await trace(run.threadId)).find(({ event }) => event === "reply"),
        ).toMatchObject({
          isError: false,
        });
        await run.idle();
        await wire.drain();
        const after = await readGatewayWallet(run.user);
        const peerAfter = (await peer?.read())?.wallet;
        const ownerUsage = await readOwnerUsage(run.user);
        const modelConfig = getChatModelById(model);
        // The peer's caller holds free credits: they keep the price from before
        // the paid price ramp.
        const toolCost = toLedgerCredits(
          FEATURE_COSTS.FETCH_URL_CONTENT * getFreeTierCreditRatio(),
        );
        const toolDebit = expect.objectContaining({
          feature: FETCH_URL_ALIAS,
          amount: expect.closeTo(-toolCost, 6),
        });
        // The local caller is an admin: metered at list value, never
        // debited (db68852807). The paid tool run on the peer is billed to
        // the caller's wallet there.
        expect(after.usage).toEqual([]);
        expect(after.reserved).toBe(0);
        expect(after.holderCount).toBe(0);
        expect(after.balance).toBeCloseTo(before.balance, 6);
        expect(after.spendable).toBeCloseTo(before.spendable, 6);
        expect(
          ownerUsage.find((row) => row.model === model)?.listValueUsd,
        ).toBeCloseTo(calculateTokenCostUsd(modelConfig, 10, 15), 9);
        const ownerToolRows = ownerUsage.filter(
          (row) => row.feature === FETCH_URL_ALIAS,
        );
        expect(ownerToolRows).toHaveLength(remote ? 0 : 1);
        if (remote) {
          expect(fetch).not.toHaveBeenCalled();
          expect(peerBefore?.reserved).toBe(0);
          expect(peerAfter?.usage).toEqual([toolDebit]);
          expect(peerAfter?.reserved).toBe(0);
          expect(peerAfter?.holderCount).toBe(0);
          expect(peerAfter?.balance).toBeCloseTo(
            (peerBefore?.balance ?? 0) +
              (peerAfter?.usage ?? []).reduce(
                (total, row) => total + row.amount,
                0,
              ),
            6,
          );
          for (const snapshot of [peerBefore, peerAfter]) {
            expect(snapshot).toBeDefined();
            if (snapshot) {
              expect(snapshot.spendable).toBe(
                listedSpendable(
                  {
                    free: snapshot.free,
                    paid: snapshot.balance - snapshot.free,
                  },
                  undefined,
                ),
              );
            }
          }
          // Fetch URL has no time limit of its own (timeoutMs: 0): such a call
          // travels as events, a direct POST would be cut off.
          expect(
            wire.deliveries.map(({ destination, event }) => [
              destination,
              event,
            ]),
          ).toEqual([
            ["peer", "tool-execute-request"],
            ["caller", "tool-execute-result"],
          ]);
        } else {
          expect(fetch).toHaveBeenCalledTimes(1);
          expect(ownerToolRows[0]?.listValueUsd).toBeGreaterThan(0);
          expect(wire.deliveries).toEqual([]);
        }
        expect(wire.failures).toEqual([]);
        expect(wire.unexpected).toEqual([]);
      } finally {
        fetch.mockRestore();
        try {
          for (const cleanup of dispose.toReversed()) {
            await cleanup();
          }
        } finally {
          wire.restore();
        }
      }
    },
    60_000,
  );
}

it.skipIf(Boolean(recording || (capture && !captureAbort)))(
  capture
    ? `captures the real ${capture.cli} stream cancellation and usage order`
    : "persists and bills usage emitted only after cancelling the synthetic ACP turn",
  async () => {
    const dispose: Array<() => Promise<void>> = [];
    let stopCapture: (() => Promise<void>) | undefined;
    const parkedMcp =
      cancelAtMcp && !cancelAtAcp ? Promise.withResolvers<void>() : undefined;
    const live =
      capture &&
      observeGatewayRecording(capture, Boolean(parkedMcp), parkedMcp?.promise);
    const turnContext =
      capture && spyOn(nativeHistory, "nativeTurnContext").mockReturnValue("");
    const system =
      capture &&
      spyOn(nativeHistory, "nativeSystemPrompt").mockReturnValue(
        cancelAtMcp
          ? "Emit the synthetic partial answer before calling the one requested Vibe MCP tool. Do not use other tools, files or external services."
          : "Answer the synthetic counting prompt using text only. Do not use any tools, files or external services.",
      );
    let usageCountAtAbort: number | undefined;
    let cliHadEndedAtAbort = false;
    const setupAbort = AbortControllerSetup.setupAbortController;
    const abort =
      live &&
      spyOn(AbortControllerSetup, "setupAbortController").mockImplementation(
        (parent) => {
          const controller = setupAbort(parent);
          controller.signal.addEventListener(
            "abort",
            () => {
              const reason: Error | undefined = controller.signal.reason;
              if (
                reason instanceof Error &&
                isStreamAbort(reason) &&
                reason.reason === AbortReason.USER_CANCELLED
              ) {
                usageCountAtAbort ??= live.usage().length;
                cliHadEndedAtAbort ||= live.terminal.length > 0;
              }
            },
            { once: true },
          );
          return controller;
        },
      );
    try {
      const selectedModel = capture ? captureModel[capture.cli] : model;
      const run = await seedSyntheticReplay(
        dispose,
        "native-gateway-cancel-usage",
        selectedModel,
      );
      const { user, threadId, toolExecutionContext } = run;
      const cancelReplay = () =>
        sendTestRequest({
          endpoint: cancel.POST,
          data: { threadId },
          user,
          toolExecutionContext,
        });
      if (live) {
        stopCapture = async () => {
          if ((await run.state()) !== ThreadStreamingState.IDLE) {
            await cancelReplay();
            await run.idle();
          }
        };
      }
      const before = await readGatewayWallet(user);
      expect(before.reserved).toBe(0);
      const partialText = "GATEWAY_PARTIAL_ANSWER";
      const started = await run.start(
        capture
          ? cancelAtMcp
            ? `Write ${partialText} on its own line first. Then call the Vibe MCP tool execute-tool with {"toolName":"${CORTEX_MKDIR_ALIAS}","input":{"path":"${recordingPath}"},"callbackMode":"wait"}. Use no other tools.`
            : `Write ${partialText} on its own line. Then list every integer from 1 through 200 separated by commas. Use no tools.`
          : "GATEWAY_CANCEL_REPLAY",
        cancelAtMcp ? CORTEX_MKDIR_ALIAS : undefined,
      );
      expect(started).toMatchObject({ success: true });
      const observedReply = await until(
        async () =>
          (await run.messages()).find(
            ({ role, content }) =>
              role === ChatMessageRole.ASSISTANT &&
              content?.includes(partialText),
          ),
        (reply) => reply !== undefined,
        "the partial native answer",
      );
      if (!observedReply) {
        return expect.unreachable("Expected a persisted partial reply");
      }
      if (live && parkedMcp) {
        await until(
          () =>
            Promise.resolve({
              calls: live.requests,
              refused: live.unexpectedCalls,
              terminal: live.terminal,
            }),
          ({ calls, refused, terminal }) =>
            calls.length > 0 || refused.length > 0 || terminal.length > 0,
          "the MCP request parked before execution",
        );
        expect(live.unexpectedCalls).toEqual([]);
        expect(live.requests).toHaveLength(1);
        expect(live.terminal).toEqual([]);
      }
      if (cancelAtAcp) {
        const frames = await until(
          () => Promise.resolve(readAcpTrace()),
          (rows) =>
            rows.some(
              ({ event }) =>
                event === "permission-parked" || event === "prompt-result",
            ),
          "the real ACP permission waiting before any decision",
        );
        const names = frames.map(({ event }) => event);
        expect(names).toContain("assistant-text");
        expect(names).toContain("permission-parked");
        expect(names).not.toContain("prompt-result");
        expect(names.indexOf("assistant-text")).toBeLessThan(
          names.indexOf("permission-parked"),
        );
      }
      if (!live) {
        // A local admin is metered, never held or debited (db68852807).
        expect((await readGatewayWallet(user)).reserved).toBe(0);
        expect((await trace(threadId)).map(({ event }) => event)).toEqual([
          "boot",
        ]);
      }
      const cancelled = await cancelReplay();
      expect(cancelled).toMatchObject({
        success: true,
        data: { cancelled: true },
      });
      await run.idle();
      const messages = await run.messages();
      const reply = messages.find(({ id }) => id === observedReply.id);
      expect(reply?.content).toContain(partialText);
      const modelConfig = getChatModelById(selectedModel);
      if (capture && live && captureDir) {
        if (usageCountAtAbort === undefined) {
          return expect.unreachable(
            "The CLI turn finished before the user cancellation reached it",
          );
        }
        expect(cliHadEndedAtAbort).toBe(false);
        expect(live.unexpectedCalls).toEqual([]);
        const acp = cancelAtAcp ? readAcpTrace() : undefined;
        if (acp) {
          const names = acp.map(({ event }) => event);
          expect(names).toContain("session/cancel");
          expect(names.indexOf("permission-parked")).toBeLessThan(
            names.indexOf("session/cancel"),
          );
          for (const result of acp) {
            if (result.event === "prompt-result") {
              expect(result.afterCancel).toBe(true);
            }
            if (result.event === "permission-decision") {
              expect(result.outcome).toBe("cancelled");
            }
          }
        }
        const after = await readGatewayWallet(user);
        const usage = live.usage();
        const metered = live.reading(modelConfig);
        // A local admin is metered, never debited (db68852807): the run's
        // usage is one owner ledger row at list value; the wallet is untouched.
        const meteredRows = (await readOwnerUsage(user)).filter(
          (row) => row.model === selectedModel,
        );
        const listValueUsd = meteredRows[0]?.listValueUsd;
        if (listValueUsd === undefined || listValueUsd === null) {
          return expect.unreachable(
            "Expected one metered native run for the owner",
          );
        }
        expect(meteredRows).toHaveLength(1);
        expect(after.usage).toEqual([]);
        expect(after.holderCount).toBe(0);
        expect(after.spendable).toBeCloseTo(before.spendable, 6);
        const settledReplies = messages.filter(
          ({ role, sequenceId, metadata }) =>
            role === ChatMessageRole.ASSISTANT &&
            sequenceId === observedReply.sequenceId &&
            typeof metadata?.creditCost === "number" &&
            typeof metadata.promptTokens === "number" &&
            typeof metadata.completionTokens === "number",
        );
        expect(settledReplies).toHaveLength(1);
        const [settledReply] = settledReplies;
        expect(settledReply?.metadata?.finishReason).toBe("stopped");
        expect(settledReply?.metadata?.creditCost).toBe(0);
        if (metered.requestCount > 0) {
          expect(settledReply?.metadata).toMatchObject({
            promptTokens: metered.inputTokens,
            completionTokens: metered.outputTokens,
            cachedInputTokens: metered.cachedInputTokens,
          });
          expect(listValueUsd).toBeCloseTo(metered.usd, 9);
        }
        writeFileSync(
          join(captureDir, `${capture.cli}-user-cancel.json`),
          `${JSON.stringify(
            {
              format: "vibe-native-cancellation-capture-1",
              cli: capture.cli,
              model: selectedModel,
              usageBeforeAbort: usage.slice(0, usageCountAtAbort),
              usageAfterAbort: usage.slice(usageCountAtAbort),
              terminal: live.terminal,
              ...(cancelAtMcp && {
                barrier: cancelAtAcp ? "acp-permission" : "mcp-execution",
              }),
              ...(acp && { acp }),
              meteredListValueUsd: listValueUsd,
              measured: metered.requestCount > 0,
              settlementOnRetainedReply: settledReply?.id === observedReply.id,
              promptTokens: settledReply?.metadata?.promptTokens,
              completionTokens: settledReply?.metadata?.completionTokens,
            },
            null,
            2,
          )}\n`,
          { flag: "wx", mode: 0o600 },
        );
        return;
      }
      const eventNames = (await trace(threadId)).map(({ event }) => event);
      expect(eventNames).toEqual(["boot", "cancel", "cancel-usage"]);
      expect(messages.some(({ role }) => role === ChatMessageRole.ERROR)).toBe(
        false,
      );
      expect(reply?.metadata).toMatchObject({
        promptTokens: 32_000,
        completionTokens: 131,
        cachedInputTokens: 20_000,
        // Metered owner turns cost the owner no credits.
        creditCost: 0,
        finishReason: "stopped",
      });
      const after = await readGatewayWallet(user);
      expect(after.usage).toEqual([]);
      expect(after.holderCount).toBe(0);
      expect(after.reserved).toBe(0);
      expect(after.spendable).toBeCloseTo(before.spendable, 6);
      // The usage reported after the cancel is metered on the retained reply.
      expect(await readOwnerUsage(user)).toEqual([
        expect.objectContaining({
          model,
          listValueUsd: expect.closeTo(
            calculateTokenCostUsd(modelConfig, 32_000, 131, 20_000),
            9,
          ),
        }),
      ]);
    } finally {
      try {
        await stopCapture?.();
        for (const cleanup of dispose.toReversed()) {
          await cleanup();
        }
      } finally {
        parkedMcp?.resolve();
        abort?.mockRestore();
        live?.restore();
        system?.mockRestore();
        turnContext?.mockRestore();
      }
    }
  },
  60_000,
);
