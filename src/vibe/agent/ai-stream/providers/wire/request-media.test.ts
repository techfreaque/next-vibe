import { afterAll, beforeAll, expect, spyOn, test } from "bun:test";
import { type ModelMessage, streamText } from "ai";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { agentEnv } from "../../../env";
import { ApiProvider, type ModelOptionBase } from "../../../models/models";
import { chatModelOptionsPool } from "../../models";
import { ProviderFactory } from "../../repository/model-choice/infra";
import { TurnTiming } from "../../repository/timing/turn-timing";
import { RequestMedia, wireMediaChars } from "./request-media";
import { withSdkImageFileParts } from "./sdk-image-parts";

const logger = createEndpointLogger(false, defaultLocale);

// Every request ends at the fetch below. A checkout without provider keys (CI)
// would be refused before it gets there.
const originalKeys = {
  OPENROUTER_API_KEY: agentEnv.OPENROUTER_API_KEY,
  NANO_GPT_API_KEY: agentEnv.NANO_GPT_API_KEY,
  OPENUNCENSORED_API_KEY: agentEnv.OPENUNCENSORED_API_KEY,
  VENICE_AI_API_KEY: agentEnv.VENICE_AI_API_KEY,
  AIMLAPI_API_KEY: agentEnv.AIMLAPI_API_KEY,
  COMPUTE_CHEAP_API_KEY: agentEnv.COMPUTE_CHEAP_API_KEY,
};
beforeAll(() => {
  Object.assign(agentEnv, {
    OPENROUTER_API_KEY: "fixture-only",
    NANO_GPT_API_KEY: "fixture-only",
    OPENUNCENSORED_API_KEY: "fixture-only",
    VENICE_AI_API_KEY: "fixture-only",
    AIMLAPI_API_KEY: "fixture-only",
    COMPUTE_CHEAP_API_KEY: "fixture-only",
  });
});
afterAll(() => {
  Object.assign(agentEnv, originalKeys);
});

function mediaBytes(size: number, head: number[]): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(size);
  for (let i = 0; i < size; i++) {
    bytes[i] = (i * 31 + (i >> 8)) & 255;
  }
  bytes.set(head);
  return bytes;
}

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const picture = mediaBytes(1_700_001, PNG);
const pictureBase64 = Buffer.from(picture).toString("base64");

const conversation: ModelMessage[] = [
  { role: "system", content: "Describe the pictures. Größe, 図, 🙂, \"q\"" },
  {
    role: "user",
    content: [
      { type: "text", text: "First\n\\ picture" },
      { type: "image", image: `data:image/png;base64,${pictureBase64}` },
      { type: "image", image: picture },
      { type: "image", image: `data:image/png;base64,iVBORw0KGgo=` },
    ],
  },
  { role: "assistant", content: "A pattern." },
  {
    role: "user",
    content: [
      { type: "image", image: `data:image/png;base64,${pictureBase64}` },
      { type: "text", text: "Is it the same? 🙂" },
    ],
  },
];

interface Sent {
  text: string;
  length: number;
  raw: BodyInit | null | undefined;
}

/** The chat request this provider puts on the network. */
async function send(
  route: ModelOptionBase,
  messages: ModelMessage[],
  mode: "api" | "chat-stream" = "api",
  /** Answers a chat request instead of the usual reply. */
  answer?: (body: string) => Response | undefined,
  timing?: TurnTiming,
): Promise<Sent> {
  const sent: Sent[] = [];
  const network = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        if (init?.method !== "POST") {
          return Response.json({ data: [] });
        }
        const bytes = await new Request(input, {
          method: "POST",
          body: init.body,
        }).arrayBuffer();
        sent.push({
          text: Buffer.from(bytes).toString(),
          length: bytes.byteLength,
          raw: init.body,
        });
        const other = answer?.(Buffer.from(bytes).toString());
        if (other) {
          return other;
        }
        return new Response(
          'data: {"choices":[{"index":0,"delta":{"content":"ok"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',
          { headers: { "content-type": "text/event-stream" } },
        );
      },
      { preconnect: fetch.preconnect },
    ),
  );
  try {
    const result = streamText({
      model: ProviderFactory.getProviderForModel(
        route,
        logger,
        rootlessToolExecutionContext(),
        undefined,
        mode,
        timing,
      ).chat(route.providerModel),
      messages: withSdkImageFileParts(messages),
      allowSystemInMessages: true,
      maxOutputTokens: 128,
      maxRetries: 0,
    });
    await result.consumeStream();
  } finally {
    network.mockRestore();
  }
  return (
    sent.find(({ length }) => length > 1024 * 1024) ??
    expect.unreachable(`${route.apiProvider} sent no large chat request`)
  );
}

const providers = [
  ApiProvider.OPENROUTER,
  ApiProvider.NANO_GPT,
  ApiProvider.OPENUNCENSORED,
  ApiProvider.VENICE_AI,
  ApiProvider.AIMLAPI,
  ApiProvider.COMPUTE_CHEAP,
].flatMap((apiProvider) => {
  const route = chatModelOptionsPool.find(
    (option) => option.apiProvider === apiProvider,
  );
  return route ? [{ apiProvider, route }] : [];
});

test.each(providers)(
  "$apiProvider gets the same bytes, and no layer above the network carries the media",
  async ({ route }) => {
    const wide = { ...route, contextWindow: 1_000_000 };
    const plain = spyOn(RequestMedia.prototype, "provider").mockImplementation(
      (provider) => provider,
    );
    const before = await send(wide, conversation);
    plain.mockRestore();
    const encode = spyOn(JSON, "stringify");
    const after = await send(wide, conversation);
    const longest = Math.max(
      ...encode.mock.results.map(({ value }) =>
        typeof value === "string" ? value.length : 0,
      ),
    );
    encode.mockRestore();

    expect(typeof before.raw).toBe("string");
    expect(after.raw).toBeInstanceOf(Uint8Array);
    expect(after.length).toBe(before.length);
    expect(after.text === before.text).toBe(true);
    expect(after.text.split(pictureBase64)).toHaveLength(4);
    expect(longest).toBeLessThan(64 * 1024);
  },
);

test.each(providers)(
  "$apiProvider turn timing records the size and pictures really sent",
  async ({ route }) => {
    const timing = new TurnTiming(performance.now());
    timing.startStep(0);
    const attempts = spyOn(timing, "startAttempt");
    const sent = await send(
      { ...route, contextWindow: 1_000_000 },
      conversation,
      "chat-stream",
      undefined,
      timing,
    );
    expect(attempts.mock.calls.map(([, evidence]) => evidence)).toContainEqual(
      expect.objectContaining({
        requestBytes: sent.length,
        requestImages: sent.text.split('"type":"image_url"').length - 1,
      }),
    );
    expect(sent.length).toBeGreaterThan(5_000_000);
  },
);

test.each(providers)(
  "$apiProvider gets no NUL from a text or a tool result (prod 2027-01-01 YXaxqG4q)",
  async ({ route }) => {
    const { text } = await send({ ...route, contextWindow: 1_000_000 }, [
      ...conversation,
      {
        role: "assistant",
        content: [
          { type: "tool-call", toolCallId: "call-1", toolName: "read", input: {} },
        ],
      },
      {
        role: "tool",
        content: [
          {
            type: "tool-result",
            toolCallId: "call-1",
            toolName: "read",
            output: { type: "text", value: "tool\u0000text" },
          },
        ],
      },
      { role: "user", content: "user\u0000text, and the letters \\u0000" },
    ]);
    const withNul: string[] = [];
    JSON.parse(text, (...[, value]) => {
      if (typeof value === "string" && value.includes("\u0000")) {
        withNul.push(value.slice(0, 40));
      }
      return value;
    });
    expect(withNul).toEqual([]);
    expect(text).toContain("tooltext");
    expect(text).toContain("usertext, and the letters \\\\u0000");
  },
);

test("a text that looks like a reference is sent as written", async () => {
  const other = `VibeMediaRef${"0".repeat(32)}x0x99999x`;
  const [{ route }] = providers;
  const sent = await send({ ...route, contextWindow: 1_000_000 }, [
    {
      role: "user",
      content: [
        { type: "text", text: other },
        { type: "image", image: picture },
      ],
    },
  ]);
  expect(sent.text).toContain(other);
  expect(sent.text).toContain(pictureBase64);
});

test("evidence counts a reference at the size of its media", () => {
  const reference = `{"${"A".repeat(256)}VibeMediaRef${"a".repeat(32)}x3x5000000x"}`;
  expect(wireMediaChars(reference)).toBe(5_000_000 + '{""}'.length);
  expect(wireMediaChars("plain")).toBe(5);
});

const smallPicture = `data:image/png;base64,${Buffer.from(
  mediaBytes(90_000, PNG),
).toString("base64")}`;

function uploads(count: number): ModelMessage[] {
  return [
    {
      role: "user",
      content: Array.from({ length: count }, () => ({
        type: "image" as const,
        image: smallPicture,
      })),
    },
  ];
}

const picturesIn = (body: string): number =>
  body.match(/data:image\/png;base64/g)?.length ?? 0;

test("22 pictures reach Venice Uncensored as its 10 newest and 12 notes (prod 2026-12-27)", async () => {
  const route = chatModelOptionsPool.find(
    ({ providerModel }) => providerModel === "venice-uncensored-1-2",
  );
  if (!route) {
    expect.unreachable("Venice Uncensored is in the catalog");
  }
  const { text } = await send(route, uploads(22), "chat-stream");
  expect(picturesIn(text)).toBe(10);
  expect(text.match(/This picture is not attached/g)?.length).toBe(12);
  // An API client's prompt stays as written.
  expect(picturesIn((await send(route, uploads(22))).text)).toBe(22);
});

test("a route that names its picture limit in a refusal gets the request again within it", async () => {
  const known = chatModelOptionsPool.find(
    ({ apiProvider }) => apiProvider === ApiProvider.VENICE_AI,
  );
  if (!known) {
    expect.unreachable("a Venice route is in the catalog");
  }
  const route = { ...known, providerModel: "new-route", mediaLimits: {} };
  const bodies: number[] = [];
  const answer = (body: string): Response | undefined => {
    bodies.push(picturesIn(body));
    return picturesIn(body) > 10
      ? Response.json(
          { error: "At most 10 image(s) may be provided in one request." },
          { status: 400 },
        )
      : undefined;
  };
  await send(route, uploads(17), "chat-stream", answer);
  expect(bodies).toEqual([17, 10]);
  // The next request of this process knows it.
  await send(route, uploads(18), "chat-stream", answer);
  expect(bodies).toEqual([17, 10, 10]);
});
