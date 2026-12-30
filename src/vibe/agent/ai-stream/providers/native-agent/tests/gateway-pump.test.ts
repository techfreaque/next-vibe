import { expect, it, mock } from "bun:test";
import type { LanguageModelV4StreamPart } from "@ai-sdk/provider";
import { streamText, tool } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { z } from "zod";

import { scopedTranslation } from "../../../stream/i18n";
import { NativeGatewayPump } from "../gateway-pump";
import { emptyUsage } from "../native-events";
import { toV4Usage } from "../parts-mapper";

const { t } = scopedTranslation.scopedT(defaultLocale);

for (const requiresConfirmation of [false, true]) {
  it(`persists gateway call and result with approval=${requiresConfirmation}`, async () => {
    const work = mock(async (): Promise<{ taskId: string }> => ({
      taskId: "task-1",
    }));
    const offered = tool({
      inputSchema: z.object({ source: z.string() }),
      execute: work,
    });
    const pump = new NativeGatewayPump({ example: offered }, [], "run", t);
    const call = Promise.withResolvers<string>();
    const returned = Promise.withResolvers<LanguageModelV4StreamPart>();
    const endTurn = mock((): void => undefined);
    const dispatched = pump.dispatch({
      request: {
        tool: offered,
        name: "example",
        arguments: { source: "user" },
        requestId: 1,
        signal: new AbortController().signal,
      },
      emit: (part): void => {
        if (part.type === "tool-call") {
          call.resolve(part.toolCallId);
        } else {
          returned.resolve(part);
        }
      },
      endTurn,
    });
    const id = await call.promise;
    expect(id).toBe("run:1");
    expect(work).not.toHaveBeenCalled();
    pump.acknowledgeCall(id, { input: { source: "user" } }, requiresConfirmation);
    const output = await returned.promise;
    expect(output.type).toBe("tool-result");
    expect(work).toHaveBeenCalledTimes(requiresConfirmation ? 0 : 1);
    expect(pump.acknowledgeResult(id, false)).toBe(true);
    const reply = await dispatched;
    expect(reply.content[0]).toMatchObject({
      type: "text",
      text: expect.stringContaining(
        requiresConfirmation ? "waiting_for_confirmation" : "task-1",
      ),
    });
    expect(endTurn).toHaveBeenCalledTimes(requiresConfirmation ? 1 : 0);
  });
}

it("executes the SDK-validated input once and returns validation failures to the child", async () => {
  const normalize = mock((source: string): string => source.trim());
  const work = mock((input: { source: string }): { source: string } => input);
  const offered = tool({
    inputSchema: z.object({ source: z.string().transform(normalize) }),
    execute: work,
  });
  const tools = { example: offered };
  const pump = new NativeGatewayPump(tools, [], "run", t);
  const endTurn = mock((): void => undefined);
  const { readable, writable } =
    new TransformStream<LanguageModelV4StreamPart>();
  const writer = writable.getWriter();
  const model = new MockLanguageModelV4({
    doStream: { stream: readable },
  });
  const run = streamText({ model, tools, prompt: "Run the example." });
  const consume = async (): Promise<void> => {
    for await (const part of run.fullStream) {
      if (part.type === "tool-call") {
        pump.acknowledgeCall(part.toolCallId, part, false);
      } else if (part.type === "tool-result") {
        expect(pump.acknowledgeResult(part.toolCallId, false)).toBe(true);
      }
    }
  };
  const consumed = consume();
  const dispatch = (source: string | number) =>
    pump.dispatch({
      request: {
        tool: offered,
        name: "example",
        arguments: { source },
        requestId: source,
        signal: new AbortController().signal,
      },
      emit: (part): void => {
        void writer.write(part);
      },
      endTurn,
    });
  const accepted = await dispatch(" user ");
  expect(accepted.isError).toBe(false);
  expect(normalize).toHaveBeenCalledTimes(1);
  expect(work).toHaveBeenCalledTimes(1);
  expect(work).toHaveBeenCalledWith(
    { source: "user" },
    expect.objectContaining({ toolCallId: "run:1" }),
  );
  const rejected = await dispatch(42);
  expect(rejected.isError).toBe(true);
  expect(work).toHaveBeenCalledTimes(1);
  expect(endTurn).not.toHaveBeenCalled();
  await writer.write({
    type: "finish",
    finishReason: { unified: "stop", raw: "completed" },
    usage: toV4Usage(emptyUsage()),
  });
  await writer.close();
  await consumed;
});

it("does not execute an unacknowledged tool after cancellation", async () => {
  const controller = new AbortController();
  const work = mock((): string => "ok");
  const offered = tool({ inputSchema: z.object({}), execute: work });
  const pump = new NativeGatewayPump({ example: offered }, [], "run", t);
  const dispatched = pump.dispatch({
    request: {
      tool: offered,
      name: "example",
      arguments: {},
      requestId: 1,
      signal: controller.signal,
    },
    emit: (): void => controller.abort(),
    endTurn: (): void => undefined,
  });
  expect((await dispatched).isError).toBe(true);
  expect(work).not.toHaveBeenCalled();
});
