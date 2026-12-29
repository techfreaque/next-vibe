/**
 * A Stop must reach work that runs under a combined abort signal: a running
 * tool, a provider body, a sub-agent and a background task. Each case goes
 * through the real function that combines the signals, down to a request that
 * a local server sees being dropped.
 */
import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import executeToolDefinition from "next-vibe/execute-tool/definition";
import { RouteExecuteRepository } from "next-vibe/execute-tool/repository";
import { runWithAsyncTaskDeadline } from "next-vibe/execute-tool/repository/async-task-deadline";
import { LocalControl } from "next-vibe/execute-tool/repository/local-control";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { createToolFromEndpoint } from "next-vibe/platforms/ai/tools-loader";

import { observeMediaProviderFetch } from "../../providers/wire/stream-transport";
import { AbortReason, isReplaced, StreamAbortError } from "./constants";
import {
  bindOwnedRunController,
  registerOwnedRun,
  releaseOwnedRun,
} from "./run-heartbeat";
import { AbortControllerSetup } from "./stream";
import { StreamControl } from "./stream-control";

const logger = createEndpointLogger(false, defaultLocale);
const user: JwtPayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};

/** Requests the server holds open, and the ones whose client went away. */
const open = new Set<string>();
const dropped = new Set<string>();
let server: ReturnType<typeof Bun.serve>;

beforeAll(() => {
  server = Bun.serve({
    port: 0,
    idleTimeout: 0,
    fetch: (request) => {
      const name = new URL(request.url).pathname;
      open.add(name);
      return new Response(
        new ReadableStream({
          start: (controller): void => {
            controller.enqueue(new TextEncoder().encode("first token"));
          },
          cancel: (): void => {
            dropped.add(name);
          },
        }),
      );
    },
  });
});
afterAll(async () => {
  await server.stop(true);
});

async function until(set: Set<string>, name: string): Promise<void> {
  for (let round = 0; round < 200 && !set.has(name); round++) {
    await Bun.sleep(5);
  }
  expect([...set]).toContain(name);
}

const settle = (work: Promise<WorkResult>): Promise<string> =>
  work.then(
    () => "completed",
    (error: Error) => error.message,
  );
type WorkResult = string | object | null | undefined;

const userStop = (): StreamAbortError =>
  new StreamAbortError(AbortReason.USER_CANCELLED);

describe("a Stop reaches", () => {
  it("a running tool and the request it makes", async () => {
    const turn = new AbortController();
    const toolCall = new AbortController();
    const handler: { signal?: AbortSignal; outcome?: Promise<string> } = {};
    const execute = spyOn(RouteExecuteRepository, "execute").mockImplementation(
      async (...args) => {
        const { signal } = LocalControl.deriveAbortSignal(
          args[5],
          new AbortController(),
        );
        handler.signal = signal;
        handler.outcome = settle(
          fetch(new URL("/tool", server.url), { signal }).then((response) =>
            response.text(),
          ),
        );
        await handler.outcome;
        return success({ result: {} });
      },
    );
    try {
      const tool = createToolFromEndpoint(executeToolDefinition.POST, {
        user,
        locale: defaultLocale,
        logger,
        toolExecutionContext: {
          ...rootlessToolExecutionContext(),
          abortSignal: turn.signal,
        },
        requiresConfirmation: false,
      });
      const result = settle(
        Promise.resolve(
          tool.execute?.(
            { toolName: "self-instance-id", input: {} },
            {
              toolCallId: "call-stop",
              messages: [],
              context: {},
              abortSignal: toolCall.signal,
            },
          ),
        ),
      );
      await until(open, "/tool");
      const reason = userStop();
      turn.abort(reason);
      expect(await result).toBe("User cancelled stream");
      await until(dropped, "/tool");
      expect(await handler.outcome).not.toBe("completed");
      expect(handler.signal?.reason).toBe(reason);
      expect(toolCall.signal.aborted).toBe(false);
    } finally {
      execute.mockRestore();
    }
  });

  it("a provider body that is already streaming", async () => {
    const turn = new AbortController();
    const request = new AbortController();
    const response = await observeMediaProviderFetch(
      fetch,
      turn.signal,
      "fixture",
    )(new URL("/provider", server.url), { signal: request.signal });
    const reader = response.body?.getReader();
    expect((await reader?.read())?.done).toBe(false);
    const next = settle(Promise.resolve(reader?.read()));
    turn.abort(userStop());
    expect(await next).not.toBe("completed");
    await until(dropped, "/provider");
  });

  it("only the replaced provider when a same-thread Retry loses its broadcast", async () => {
    const threadId = crypto.randomUUID();
    const oldRunId = crypto.randomUUID();
    const newRunId = crypto.randomUUID();
    const oldRun = new AbortController();
    const newRun = new AbortController();
    registerOwnedRun(oldRunId, threadId, logger);
    bindOwnedRunController(oldRunId, oldRun);
    registerOwnedRun(newRunId, threadId, logger);
    bindOwnedRunController(newRunId, newRun);
    const broadcast = spyOn(StreamControl, "deliver").mockImplementation(
      () => undefined,
    );
    try {
      const response = await observeMediaProviderFetch(
        fetch,
        oldRun.signal,
        "fixture",
      )(new URL("/replaced-provider", server.url));
      const reader = response.body?.getReader();
      expect((await reader?.read())?.done).toBe(false);
      const next = settle(Promise.resolve(reader?.read()));

      StreamControl.replace(
        { threadId, runId: newRunId, replacedRunId: oldRunId },
        user,
        logger,
      );

      expect(await next).not.toBe("completed");
      await until(dropped, "/replaced-provider");
      expect(isReplaced(oldRun.signal.reason)).toBe(true);
      expect(newRun.signal.aborted).toBe(false);
    } finally {
      broadcast.mockRestore();
      oldRun.abort();
      releaseOwnedRun(oldRunId);
      releaseOwnedRun(newRunId);
    }
  });

  it("a sub-agent started under a tool's signal", async () => {
    const turn = new AbortController();
    const reason = userStop();
    // Turn -> tool call (combined) -> handler -> the sub-agent's own stream.
    const started = Promise.withResolvers<AbortSignal>();
    const execute = spyOn(RouteExecuteRepository, "execute").mockImplementation(
      async (...args) => {
        const handler = LocalControl.deriveAbortSignal(
          args[5],
          new AbortController(),
        );
        const child = AbortControllerSetup.setupAbortController(handler.signal);
        started.resolve(child.signal);
        await settle(
          fetch(new URL("/sub-agent", server.url), {
            signal: child.signal,
          }).then((response) => response.text()),
        );
        return success({ result: {} });
      },
    );
    try {
      const tool = createToolFromEndpoint(executeToolDefinition.POST, {
        user,
        locale: defaultLocale,
        logger,
        toolExecutionContext: {
          ...rootlessToolExecutionContext(),
          abortSignal: turn.signal,
        },
        requiresConfirmation: false,
      });
      const result = settle(
        Promise.resolve(
          tool.execute?.(
            { toolName: "self-instance-id", input: {} },
            {
              toolCallId: "call-sub-agent",
              messages: [],
              context: {},
              abortSignal: new AbortController().signal,
            },
          ),
        ),
      );
      const child = await started.promise;
      await until(open, "/sub-agent");
      // The combined signal has no other holder than this chain.
      Bun.gc(true);
      turn.abort(reason);
      expect(await result).toBe("User cancelled stream");
      expect(child.reason).toBe(reason);
      await until(dropped, "/sub-agent");
    } finally {
      execute.mockRestore();
    }
  });

  it("a background task, and tells its Stop from its deadline", async () => {
    const task = new AbortController();
    const seen: { signal?: AbortSignal } = {};
    const run = runWithAsyncTaskDeadline(
      async (signal) => {
        seen.signal = signal;
        return await settle(
          fetch(new URL("/task", server.url), { signal }).then((response) =>
            response.text(),
          ),
        );
      },
      task.signal,
      60_000,
      new Error("task timeout"),
    );
    await until(open, "/task");
    Bun.gc(true);
    const reason = userStop();
    task.abort(reason);
    expect(await run).toMatchObject({ timedOut: false });
    expect(seen.signal?.reason).toBe(reason);
    await until(dropped, "/task");
  });
});
