/**
 * Trial r0101g, 2027-01-01: OpenRouter answered every request with a plain
 * 503 and a model that two more hosts serve gave no answer. Each host here is
 * a real local HTTP server, so the statuses, refused connections and times are
 * the ones a chat turn would see.
 */

import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { streamText } from "ai";
import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { AgentEnvAvailability } from "../../../availability/env-availability";
import * as envAvailabilityModule from "../../../availability/env-availability";
import { ApiProvider } from "../../../models/models";
import {
  ChatModelId,
  type ChatModelOption,
  chatModelOptionsPool,
} from "../../models";
import {
  clearRouteStalls,
  isRouteStalled,
  recordRouteOutput,
} from "../../providers/routing/route-stall-breaker";
import * as dearHostBudget from "../../providers/routing/dear-host-budget";
import { ProviderFactory } from "./infra";
import { withRouteRefusalFailover } from "./route-refusal-failover";

const allHosts: AgentEnvAvailability = {
  openRouter: true,
  claudeCode: false,
  voice: false,
  braveSearch: false,
  mojeekSearch: false,
  yepSearch: false,
  kagiSearch: false,
  anySearch: false,
  uncensoredAI: false,
  freedomGPT: false,
  gabAI: false,
  veniceAI: true,
  nanoGPT: true,
  openUncensored: true,
  scrappey: false,
  openAiImages: false,
  openAiStt: false,
  replicate: false,
  falAi: false,
  modelsLab: false,
  edenAiStt: false,
  deepgram: false,
  openAiTts: false,
  edenAiTts: false,
  elevenlabs: false,
  unbottledSystem: false,
  unbottledForce: false,
};
const user = {
  isPublic: true as const,
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.PUBLIC],
};

const { OPENROUTER, NANO_GPT, OPENUNCENSORED, VENICE_AI } = ApiProvider;

const chunk = (delta: { content?: string }, finish: string | null): string =>
  `data: ${JSON.stringify({
    id: "fixture",
    object: "chat.completion.chunk",
    created: 1,
    model: "fixture",
    choices: [{ index: 0, delta, finish_reason: finish }],
  })}\n\n`;
const sse = (body: string): Response =>
  new Response(body, { headers: { "content-type": "text/event-stream" } });
const answer = (text: string) => (): Response =>
  sse(`${chunk({ content: text }, null)}${chunk({}, "stop")}data: [DONE]\n\n`);
const failing = (status: number, code: string | number = status) => (): Response =>
  Response.json(
    { error: { message: "Service unavailable", code } },
    { status },
  );
/** One word, then the host is gone without a finish. */
const cutAfterFirstWord = (): Response =>
  sse(chunk({ content: "Half" }, null));

type Host = (() => Response) | "refused";
const servers: Array<ReturnType<typeof Bun.serve>> = [];
const asked: ApiProvider[] = [];

function startHost(provider: ApiProvider, host: Host): string {
  const server = Bun.serve({
    port: 0,
    fetch: () => {
      asked.push(provider);
      return host === "refused" ? new Response() : host();
    },
  });
  const url = `http://127.0.0.1:${server.port}`;
  if (host === "refused") {
    void server.stop(true);
  } else {
    servers.push(server);
  }
  return url;
}

function route(id: ChatModelId, provider: ApiProvider): ChatModelOption {
  const option = chatModelOptionsPool.find(
    (candidate) => candidate.id === id && candidate.apiProvider === provider,
  );
  return option ?? expect.unreachable(`missing ${provider} route of ${id}`);
}

const availability = spyOn(envAvailabilityModule, "getEnvAvailability");
const providerFactory = spyOn(ProviderFactory, "getProviderForModel");

beforeEach(() => {
  clearRouteStalls();
  availability.mockResolvedValue(allHosts);
});
afterEach(async () => {
  providerFactory.mockReset();
  clearRouteStalls();
  asked.length = 0;
  await Promise.all(servers.splice(0).map((server) => server.stop(true)));
});
afterAll(() => {
  availability.mockRestore();
  providerFactory.mockRestore();
});

/** One chat turn of `id` that starts at `firstHost`. */
async function turn(
  hosts: Partial<Record<ApiProvider, Host>>,
  {
    id = ChatModelId.MUSE_GLIMMER_1_5,
    threadId = null,
    includeRawChunks = false,
    firstHost = OPENROUTER,
  }: {
    id?: ChatModelId;
    threadId?: string | null;
    includeRawChunks?: boolean;
    firstHost?: ApiProvider;
  } = {},
): Promise<{
  text: string;
  failed: boolean;
  served: ApiProvider[];
  errors: Array<[string, string]>;
  warnings: string[];
  firstWordMs: number;
}> {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const chatOf = (
    provider: ApiProvider,
  ): ReturnType<ReturnType<typeof createOpenAICompatible>["chatModel"]> =>
    createOpenAICompatible({
      name: provider,
      baseURL: startHost(
        provider,
        hosts[provider] ?? answer(`from ${provider}`),
      ),
    }).chatModel("fixture");
  providerFactory.mockImplementation((option) => ({
    chat: () => chatOf(option.apiProvider),
  }));
  const served: ApiProvider[] = [];
  const first = route(id, firstHost);
  const startedAt = performance.now();
  let firstWordMs = Number.NaN;
  let text = "";
  let failed = false;
  const result = streamText({
    model: withRouteRefusalFailover(
      chatOf(firstHost),
      first,
      {
        user,
        logger,
        toolExecutionContext: rootlessToolExecutionContext(),
        threadId,
        source: "chat",
      },
      (option) => served.push(option.apiProvider),
    ),
    prompt: "Offline fixture",
    include: { rawChunks: includeRawChunks },
    onError: mock(() => undefined),
  });
  for await (const part of result.fullStream) {
    if (part.type === "text-delta") {
      firstWordMs = Number.isNaN(firstWordMs)
        ? performance.now() - startedAt
        : firstWordMs;
      text += part.text;
    } else if (part.type === "error") {
      failed = true;
    }
  }
  return {
    text,
    failed,
    served,
    errors: error.mock.calls.map(([message, metadata]) => [
      message,
      String(
        typeof metadata === "object" &&
          metadata !== null &&
          "apiProvider" in metadata
          ? metadata.apiProvider
          : "",
      ),
    ]),
    warnings: warn.mock.calls.map(([message]) => message),
    firstWordMs,
  };
}

describe("a host that fails before the first word", () => {
  it.each([401, 402, 408, 429, 500, 502, 503, 504])(
    "hands the turn to the next host of the same model on %i",
    async (status) => {
      const result = await turn({ [OPENROUTER]: failing(status) });
      expect(result.text).toBe(`from ${NANO_GPT}`);
      expect(result.failed).toBe(false);
      // One request each, one serving host: one answer and one charge.
      expect(asked).toEqual([OPENROUTER, NANO_GPT]);
      expect(result.served).toEqual([NANO_GPT]);
      // The failure stays an error that names the host.
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]?.[1]).toBe(OPENROUTER);
    },
  );

  it("does the same when nothing listens, without the SDK's waits", async () => {
    const usual = await turn({ [OPENROUTER]: answer("usual") });
    expect(usual.text).toBe("usual");
    expect(usual.served).toEqual([]);
    asked.length = 0;
    for (const host of ["refused", failing(503)] satisfies Host[]) {
      const result = await turn({ [OPENROUTER]: host });
      expect(result.text).toBe(`from ${NANO_GPT}`);
      expect(result.errors).toEqual([
        ["[Route failover] Provider unavailable on route", OPENROUTER],
      ]);
      // The SDK alone waits 2 s and then 4 s before it gives up.
      expect(result.firstWordMs - usual.firstWordMs).toBeLessThan(1000);
    }
  });

  it("asks the host after a second dead one and reports both, in order", async () => {
    const result = await turn({
      [OPENROUTER]: failing(503),
      [NANO_GPT]: "refused",
    });
    expect(result.text).toBe(`from ${VENICE_AI}`);
    expect(result.served).toEqual([NANO_GPT, VENICE_AI]);
    expect(result.errors.map(([, provider]) => provider).toSorted()).toEqual(
      [OPENROUTER, NANO_GPT].toSorted(),
    );
  });

  it("ends with the failure when every host is down", async () => {
    const result = await turn({
      [OPENROUTER]: "refused",
      [NANO_GPT]: "refused",
      [VENICE_AI]: failing(400),
    });
    expect(result.failed).toBe(true);
    expect(result.text).toBe("");
    // The first host's failure may be retried, so the SDK backs off first.
  }, 20_000);

  it("keeps a wrong request of ours on the host", async () => {
    const result = await turn({ [OPENROUTER]: failing(400) });
    expect(result.failed).toBe(true);
    expect(asked).toEqual([OPENROUTER]);
    expect(result.served).toEqual([]);
  });

  it("repeats nothing after the first word", async () => {
    const result = await turn({
      [OPENROUTER]: failing(503),
      [NANO_GPT]: cutAfterFirstWord,
    }, { includeRawChunks: true });
    expect(result.text).toBe("Half");
    expect(asked).toEqual([OPENROUTER, NANO_GPT]);
  });

  it("does not take a host below our margin and says so", async () => {
    const result = await turn(
      { [OPENROUTER]: failing(503) },
      { id: ChatModelId.DEEPSEEK_V4_1_FLASH_1214 },
    );
    expect(result.failed).toBe(true);
    expect(new Set(asked)).toEqual(new Set([OPENROUTER]));
    // Said once, when the host has no try left.
    expect(
      result.warnings.filter((warning) =>
        warning.startsWith("[Route failover] Next host not asked"),
      ),
    ).toEqual([
      "[Route failover] Next host not asked: below our margin at the price shown",
    ]);
  }, 15_000);

  // Prod 2027-01-02 xAwoPSVx1gneaRf9: one bare 502, the retry answered.
  it("says nothing about a dear host when the first one answers its retry", async () => {
    let failures = 1;
    const result = await turn(
      {
        [NANO_GPT]: () =>
          failures-- > 0
            ? new Response(null, { status: 502 })
            : answer("retried")(),
      },
      {
        id: ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
        firstHost: NANO_GPT,
      },
    );
    expect(result.text).toBe("retried");
    expect(asked).toEqual([NANO_GPT, NANO_GPT]);
    expect(result.warnings).not.toContain(
      "[Route failover] Next host not asked: below our margin at the price shown",
    );
  }, 15_000);

  // Prod 2027-01-02 tDPbOMrunvoBgZG9: a 503, then a retry that answered 200
  // with only an error. The warning came before that retry.
  it("says nothing about a dear host when the retry streams only an error", async () => {
    let failures = 1;
    const result = await turn(
      {
        [OPENUNCENSORED]: () =>
          failures-- > 0
            ? failing(503, "no_provider_available")()
            : sse(
                `data: ${JSON.stringify({ error: { message: "busy", code: "no_provider_available" } })}\n\ndata: [DONE]\n\n`,
              ),
      },
      { id: ChatModelId.DEEPSEEK_RSI, firstHost: OPENUNCENSORED },
    );
    expect(result.failed).toBe(true);
    expect(asked).toEqual([OPENUNCENSORED, OPENUNCENSORED]);
    expect(result.warnings).not.toContain(
      "[Route failover] Next host not asked: below our margin at the price shown",
    );
  }, 15_000);

  // Prod 2026-12-27 37j_Cz7T9u1UDiLe: NanoGPT was out and OpenUncensored,
  // dearer than the price shown, took the request.
  it("asks a dear host last when the first one says it is out, and logs it", async () => {
    const threadId = crypto.randomUUID();
    const id = ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED;
    const result = await turn(
      { [NANO_GPT]: failing(429, "model_overloaded") },
      { id, firstHost: NANO_GPT, threadId },
    );
    expect(result.text).toBe(`from ${OPENUNCENSORED}`);
    expect(asked).toEqual([NANO_GPT, OPENUNCENSORED]);
    expect(result.warnings).toContain(
      "[Route failover] Next host asked below our margin at the price shown",
    );
    // The next message asks the host that earns our margin first.
    expect(isRouteStalled(route(id, NANO_GPT), undefined, threadId)).toBe(
      false,
    );
  });

  it("asks a dear host behind any other failure only while the daily loss has room", async () => {
    const room = spyOn(dearHostBudget, "dearHostLossLeft").mockResolvedValue(
      true,
    );
    try {
      const result = await turn(
        { [OPENROUTER]: failing(503) },
        { id: ChatModelId.DEEPSEEK_V4_1_FLASH_1214 },
      );
      expect(result.text).toBe(`from ${VENICE_AI}`);
      expect(result.failed).toBe(false);
    } finally {
      room.mockRestore();
    }
  });

  it("starts the thread's next message on a host that answers, until the first one is back", async () => {
    const threadId = crypto.randomUUID();
    const first = route(ChatModelId.MUSE_GLIMMER_1_5, OPENROUTER);
    await turn({ [OPENROUTER]: failing(503) }, { threadId });
    expect(isRouteStalled(first, undefined, threadId)).toBe(true);
    expect(isRouteStalled(first, undefined, crypto.randomUUID())).toBe(false);
    recordRouteOutput(first.apiProvider, first.providerModel, 0);
    expect(isRouteStalled(first, undefined, threadId)).toBe(false);
  });
});
