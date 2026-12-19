import { describe, expect, it } from "bun:test";

import {
  estimateChatAttemptCostUsd,
  estimateChatRequestChars,
  observeChatBody,
  type UnreportedChatAttempt,
} from "./estimated-attempts";

const encoder = new TextEncoder();

function sse(...lines: string[]): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    start(controller): void {
      for (const line of lines) {
        controller.enqueue(encoder.encode(`${line}\n\n`));
      }
      controller.close();
    },
  });
}

async function drain(stream: ReadableStream<Uint8Array>): Promise<void> {
  const reader = stream.getReader();
  while (!(await reader.read()).done) {
    // consume
  }
}

type End = Pick<
  UnreportedChatAttempt,
  "endedBy" | "finishReason"
> & { outputChars: number };

it("keeps vision input estimates independent of inline image byte size", () => {
  const estimate = (url: string): number => {
    const messages = [
      { content: [{ type: "image_url", image_url: { url } }] },
    ];
    return estimateChatRequestChars(JSON.stringify(messages).length, messages);
  };
  expect(estimate(`data:image/png;base64,${"A".repeat(4_000_000)}`)).toBe(
    estimate("https://example.com/image.png"),
  );
  const text = JSON.stringify([{ content: "data:image/png;base64,AAAA" }]);
  expect(
    estimateChatRequestChars(text.length, [{ content: "data:image/png;base64,AAAA" }]),
  ).toBe(text.length);
});

describe("estimateChatAttemptCostUsd", () => {
  it("prices request and streamed characters at the token tariff", () => {
    // 4000 chars = 1000 input tokens at $1/M, 400 chars = 100 output at $3/M.
    expect(
      estimateChatAttemptCostUsd({
        requestChars: 4000,
        outputChars: 400,
        inputTokenCost: 1,
        outputTokenCost: 3,
      }),
    ).toBeCloseTo(0.0013, 10);
  });
});

describe("observeChatBody", () => {
  it("reports a stream that ended without a cost, with its streamed size", async () => {
    const ends: End[] = [];
    await drain(
      observeChatBody(
        sse(
          'data: {"choices":[{"delta":{"content":"hello"}}]}',
          'data: {"choices":[{"delta":{"content":"abc"},"finish_reason":"stop"}]}',
        ),
        { signal: null, onUnreported: (end) => ends.push(end) },
      ),
    );
    expect(ends).toEqual([
      { endedBy: "body", finishReason: "stop", outputChars: 8 },
    ]);
  });

  it("records nothing when the usage chunk reported a cost", async () => {
    const ends: End[] = [];
    await drain(
      observeChatBody(
        sse(
          'data: {"choices":[{"delta":{"content":"hi"}}]}',
          'data: {"usage":{"total_tokens":3},"cost":{"usd":0.0123}}',
        ),
        { signal: null, onUnreported: (end) => ends.push(end) },
      ),
    );
    expect(ends).toEqual([]);
  });

  it("reports a stream the consumer cancelled", async () => {
    const ends: End[] = [];
    const stream = observeChatBody(
      sse('data: {"choices":[{"delta":{"content":"partial"}}]}'),
      { signal: null, onUnreported: (end) => ends.push(end) },
    );
    const reader = stream.getReader();
    await reader.read();
    await reader.cancel();
    expect(ends).toEqual([
      { endedBy: "cancelled", finishReason: null, outputChars: 7 },
    ]);
  });

  it("reports a stream closed after its finish event as finished", async () => {
    const ends: End[] = [];
    const stream = observeChatBody(
      sse(
        'data: {"choices":[{"delta":{"content":"done"},"finish_reason":"stop"}]}',
      ),
      { signal: null, onUnreported: (end) => ends.push(end) },
    );
    const reader = stream.getReader();
    await reader.read();
    await reader.cancel();
    expect(ends).toEqual([
      { endedBy: "body", finishReason: "stop", outputChars: 4 },
    ]);
  });
});
