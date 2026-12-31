/**
 * Another instance answers a turn of this chat. Until it accepts the turn it
 * can refuse it, and a refusal must cost nothing: the answer being written goes
 * on. Once accepted, the request is over and the turn holds the thread.
 */

import { and, eq } from "drizzle-orm";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { DefaultFolderId } from "../../../../core/execution-context";
import { defaultLocale } from "../../../../core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../../../../core/route/response.schema";
import { db } from "../../../../database";
import type { JwtPrivatePayloadType } from "../../../../identity/auth/types";
import { createEndpointLogger } from "../../../../logger/server";
import { resolveTestAdminUser } from "../../../../tooling/testing/testing-suite/resolve-test-user";
import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { ChatModelId } from "../../models";
import definitions, {
  type AiStreamPostResponseOutput,
} from "../../stream/definition";
import { scopedTranslation } from "../../stream/i18n";
import type { WidgetData } from "../../../../core/utils/json";
import type {
  KeyedSignalRef,
  KeyedSignalSubscription,
} from "../../../../realtime/server/keyed-signal";
import { AcceptSignals } from "../../../../execute-tool/repository/accept-signals";
import { beatOwnedRuns, releaseOwnedRun } from "../run-state/run-heartbeat";
import { StreamControl } from "../run-state/stream-control";
import {
  type AcceptedTurn,
  admitReplacing,
  type TurnLease,
} from "../intake/turn-admission";
import type { runRelayBranch as runRelayBranchType } from "./caller";

const PEER = "acceptance-peer";
type Answer = ResponseType<AiStreamPostResponseOutput>;
interface PeerCall {
  acceptSignalId?: string;
  stopSignal?: AbortSignal;
  answer: (result: Answer) => void;
}
const called = vi.fn<(call: PeerCall) => void>();

vi.mock("../../../../execute-tool/repository/run-endpoint-remote", () => ({
  runEndpointRemote: (call: {
    input: { executionContext: { acceptSignalId?: string } };
    toolExecutionContext: { peerStopSignal?: AbortSignal };
  }) =>
    new Promise<Answer>((resolve) => {
      called({
        acceptSignalId: call.input.executionContext.acceptSignalId,
        stopSignal: call.toolExecutionContext.peerStopSignal,
        answer: resolve,
      });
    }),
}));
// Signals travel through the running server's hub, which a test does not have.
const waiting = new Map<string, Set<(payload: WidgetData) => void>>();
vi.mock("../../../../realtime/server/keyed-signal", () => ({
  KeyedRemoteSignal: {
    subscribe: <T>(params: {
      ref: KeyedSignalRef;
      parse: (payload: WidgetData) => T | null;
    }): KeyedSignalSubscription<T> => {
      const { promise, resolve } = Promise.withResolvers<T>();
      const receive = (payload: WidgetData): void => {
        const value = params.parse(payload);
        if (value !== null) {
          resolve(value);
        }
      };
      const listeners = waiting.get(params.ref.key) ?? new Set();
      waiting.set(params.ref.key, listeners.add(receive));
      return {
        signal: promise,
        ready: Promise.resolve(),
        lost: new Promise(() => undefined),
        cancel: () => listeners.delete(receive),
      };
    },
    deliver: (params: { ref: KeyedSignalRef; payload: WidgetData }): void => {
      for (const receive of waiting.get(params.ref.key) ?? []) {
        receive(params.payload);
      }
    },
  },
}));
vi.mock("../../../../remote-connection/routing", () => ({
  ExecuteToolRouting: {
    resolveTarget: async () => null,
    resolveInferenceProvider: async () => ({
      instanceId: PEER,
      remoteUrl: "http://localhost:9",
    }),
  },
}));

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const refusal = (): Answer =>
  fail({
    message: t("post.errors.serviceUnavailable.title"),
    errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
  });

describe("a turn another instance answers", () => {
  // Imported after the mocks, so it binds to them.
  let runRelayBranch: typeof runRelayBranchType;
  let user: JwtPrivatePayloadType;
  let threadId = "";
  let questionId = "";
  const runningRunId = crypto.randomUUID();
  const threads: string[] = [];

  beforeAll(async () => {
    ({ runRelayBranch } = await import("./caller"));
    user = await resolveTestAdminUser();
  }, 60_000);

  beforeEach(async () => {
    called.mockReset();
    threadId = crypto.randomUUID();
    questionId = crypto.randomUUID();
    threads.push(threadId);
    await db.insert(chatThreads).values({
      id: threadId,
      userId: user.id,
      title: "acceptance",
      rootFolderId: DefaultFolderId.PRIVATE,
      streamingState: ThreadStreamingState.STREAMING,
      streamingRunId: runningRunId,
      streamingHeartbeatAt: new Date(),
    });
  });

  afterAll(async () => {
    for (const id of threads) {
      await db.delete(chatThreads).where(eq(chatThreads.id, id));
    }
  });

  const thread = async (): Promise<
    { state: ThreadStreamingState; runId: string | null } | undefined
  > =>
    (
      await db
        .select({
          state: chatThreads.streamingState,
          runId: chatThreads.streamingRunId,
        })
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId))
    ).at(0);

  /** A retry while an answer is being written, up to the call to the peer. */
  const start = async (
    headless = false,
  ): Promise<{
    run: ReturnType<typeof runRelayBranchType>;
    peer: PeerCall;
    accepted: Promise<AcceptedTurn>;
    onAccepted: ReturnType<typeof vi.fn<(turn: AcceptedTurn) => void>>;
    stopped: () => boolean;
  }> => {
    const running = StreamControl.subscribe(
      threadId,
      runningRunId,
      user,
      logger,
    );
    let isStopped = false;
    void running.signal.then(() => {
      isStopped = true;
      return undefined;
    });
    const lease: TurnLease = {};
    let admissions = 0;
    const takeThread = async (options: {
      runId?: string;
      unlessRunning?: boolean;
    }): Promise<void> => {
      lease.claim ??=
        (await admitReplacing(threadId, logger, options)) ?? undefined;
    };
    const accepted = Promise.withResolvers<AcceptedTurn>();
    const onAccepted = vi.fn<(turn: AcceptedTurn) => void>((turn) => {
      accepted.resolve(turn);
    });
    const dispatched = new Promise<PeerCall>((resolve) => {
      called.mockImplementation(resolve);
    });
    const run = runRelayBranch({
      data: definitions.POST.requestSchema.parse({
        ...definitions.POST.examples.requests.default,
        operation: "retry",
        content: "Answer again",
        model: ChatModelId.GAB_AI_ARYA,
        threadId,
        userMessageId: questionId,
        parentMessageId: null,
        rootFolderId: DefaultFolderId.PRIVATE,
      }),
      locale: defaultLocale,
      logger,
      user,
      userId: user.id,
      leadId: user.leadId,
      ipAddress: undefined,
      headless,
      turnStepLimit: 10,
      turnCreditLimit: 100,
      aiStreamT: t,
      subAgentDepth: 0,
      lease,
      admitTurn: async (checked) => {
        // Asked twice, the admission calls the turn's own message a duplicate.
        expect(admissions++).toBe(0);
        await takeThread({ unlessRunning: !checked });
        return null;
      },
      takeThread,
      onAccepted,
    });
    const peer = await Promise.race([
      dispatched,
      run.then((result) =>
        expect.unreachable(`no call to the peer: ${JSON.stringify(result)}`),
      ),
    ]);
    return {
      run,
      peer,
      accepted: accepted.promise,
      onAccepted,
      stopped: () => isStopped,
    };
  };
  const accept = (peer: PeerCall): string => {
    const messageId = crypto.randomUUID();
    AcceptSignals.deliver(
      { signalId: peer.acceptSignalId ?? "", messageId },
      user,
      logger,
    );
    return messageId;
  };
  const errorCards = async (): Promise<(string | null)[]> =>
    (
      await db
        .select({ parentId: chatMessages.parentId })
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.threadId, threadId),
            eq(chatMessages.role, ChatMessageRole.ERROR),
          ),
        )
    ).map(({ parentId }) => parentId);

  it("a turn that keeps to a project folder is not handed to the peer", async () => {
    const send = (sandbox: "read-only" | "workspace-write") =>
      runRelayBranch({
        data: definitions.POST.requestSchema.parse({
          ...definitions.POST.examples.requests.default,
          operation: "retry",
          content: "Answer again",
          model: ChatModelId.GAB_AI_ARYA,
          threadId,
          userMessageId: questionId,
          parentMessageId: null,
          rootFolderId: DefaultFolderId.PRIVATE,
        }),
        projectFolder: { path: "/srv/project", sandbox },
        locale: defaultLocale,
        logger,
        user,
        userId: user.id,
        leadId: user.leadId,
        ipAddress: undefined,
        headless: false,
        turnStepLimit: 10,
        turnCreditLimit: 100,
        aiStreamT: t,
        subAgentDepth: 0,
        lease: {},
        admitTurn: () => expect.unreachable("admitted"),
        takeThread: () => expect.unreachable("took the thread"),
      });
    for (const sandbox of ["read-only", "workspace-write"] as const) {
      expect(await send(sandbox)).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
        message: expect.stringContaining("/srv/project"),
      });
    }
    expect(called).not.toHaveBeenCalled();
  }, 60_000);

  it("a refusal leaves the answer that is being written alone", async () => {
    const turn = await start();
    expect(await thread()).toEqual({
      state: ThreadStreamingState.STREAMING,
      runId: runningRunId,
    });
    turn.peer.answer(refusal());
    expect((await turn.run)?.success).toBe(false);
    expect(turn.onAccepted).not.toHaveBeenCalled();
    expect(turn.stopped()).toBe(false);
    expect(await thread()).toEqual({
      state: ThreadStreamingState.STREAMING,
      runId: runningRunId,
    });
    // The request's own answer carries the refusal.
    expect(await errorCards()).toEqual([]);
  }, 60_000);

  it("an acceptance ends the request and the replaced answer before the result", async () => {
    const turn = await start();
    const messageId = accept(turn.peer);
    const accepted = await turn.accepted;
    expect(accepted).toMatchObject({ threadId, messageId });
    expect(turn.stopped()).toBe(true);
    const held = await thread();
    expect(held?.state).toBe(ThreadStreamingState.STREAMING);
    expect(held?.runId).not.toBe(runningRunId);
    expect(accepted.runId).toBe(held?.runId);

    const latestHeartbeat = new Date(Date.now() + 16 * 60_000);
    await beatOwnedRuns(latestHeartbeat);
    const [lease] = await db
      .select({ at: chatThreads.streamingHeartbeatAt })
      .from(chatThreads)
      .where(eq(chatThreads.id, threadId));
    expect(lease?.at).toEqual(latestHeartbeat);

    turn.peer.answer(
      success({ success: true, messageId, responseThreadId: threadId }),
    );
    expect((await turn.run)?.success).toBe(true);
    expect((await thread())?.state).toBe(ThreadStreamingState.IDLE);
    expect(turn.onAccepted).toHaveBeenCalledTimes(1);
    expect(await errorCards()).toEqual([]);
  }, 60_000);

  it("a result lost after the acceptance is shown below the question", async () => {
    const turn = await start();
    accept(turn.peer);
    await turn.accepted;
    turn.peer.answer(refusal());
    expect((await turn.run)?.success).toBe(false);
    expect(await errorCards()).toEqual([questionId]);
  }, 60_000);

  it("stops a replaced peer call and leaves the successor's claim in place", async () => {
    const turn = await start();
    accept(turn.peer);
    await turn.accepted;
    const successor = await admitReplacing(threadId, logger);
    try {
      expect(turn.peer.stopSignal?.aborted).toBe(false);
      if (!successor) {
        expect.unreachable("The synthetic retry did not take the thread");
      }
      StreamControl.replace(successor, user, logger);
      expect(turn.peer.stopSignal?.aborted).toBe(true);
      turn.peer.answer(refusal());
      await turn.run;
      expect((await thread())?.runId).toBe(successor.runId);
      expect(await errorCards()).toEqual([]);
    } finally {
      turn.peer.answer(refusal());
      await turn.run;
      if (successor) {
        releaseOwnedRun(successor.runId);
      }
    }
  }, 60_000);

  it("a peer that never announces takes the thread with its finished answer", async () => {
    const turn = await start();
    turn.peer.answer(
      success({
        success: true,
        messageId: crypto.randomUUID(),
        responseThreadId: threadId,
      }),
    );
    expect((await turn.run)?.success).toBe(true);
    expect(turn.stopped()).toBe(true);
    expect((await thread())?.runId).not.toBe(runningRunId);
    expect(turn.onAccepted).not.toHaveBeenCalled();
  }, 60_000);

  it("a caller that waits for the whole answer asks for no announcement", async () => {
    const turn = await start(true);
    expect(turn.peer.acceptSignalId).toBeUndefined();
    expect((await thread())?.runId).not.toBe(runningRunId);
    turn.peer.answer(refusal());
    expect((await turn.run)?.success).toBe(false);
  }, 60_000);
});
