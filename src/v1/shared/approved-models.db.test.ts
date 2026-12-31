/**
 * The models an installation approved, on every way a model is reached: API,
 * agent runs (the loop chats use too), media and search. Runs on a real
 * database with a local server that speaks the OpenAI format as provider.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import type { Server } from "bun";
import { eq } from "drizzle-orm";
import { HeadlessRun } from "next-vibe/agent/ai-stream/run/headless-run";
import runEndpoints from "next-vibe/agent/ai-stream/run/definition";
import { scopedTranslation as streamTranslation } from "next-vibe/agent/ai-stream/stream/i18n";
import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import ownServers from "next-vibe/agent/ai-providers/own-servers/definition";
import serverTest from "next-vibe/agent/ai-providers/own-servers/test/definition";
import facts from "next-vibe/agent/ai-providers/facts/definition";
import { generateEmbeddingWithCost } from "next-vibe/agent/cortex/embeddings/service";
import { agentEnv } from "next-vibe/agent/env";
import access from "next-vibe/agent/models/access/definition";
import {
  installationModelSettings,
  ownModels,
  ownModelServers,
} from "next-vibe/agent/models/access/db";
import { refuseUnapprovedModel } from "next-vibe/agent/models/access/refusal.server";
import { reloadInstallationModels } from "next-vibe/agent/models/access/store.server";
import { IMAGE_UPSCALER } from "next-vibe/agent/media/image-upscale/models";
import modelList from "next-vibe/agent/models/list/definition";
import {
  makeHeadlessContext,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { z } from "zod";

import { ApiKeyAuth } from "@/api-keys/auth";
import apiKeys from "@/api-keys/definition";

import { V1AudioSpeechRepository } from "../audio/speech/repository";
import { V1ChatCompletionsRepository } from "../chat/completions/repository";
import { scopedTranslation } from "../i18n";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const KEY = "local-test-key";
const NOT_APPROVED = "kimi-k3";
const originalOpenRouterKey = agentEnv.OPENROUTER_API_KEY;

let provider: Server<undefined>;
let customer: E2ECreditUser;
let admin: JwtPrivatePayloadType;
let apiKey = "";
let serverId = "";

/** Answers like vLLM. The small model takes neither tools nor pictures. */
async function answer(request: Request): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (request.headers.get("authorization") !== `Bearer ${KEY}`) {
    return Response.json({ error: { message: "bad key" } }, { status: 401 });
  }
  if (pathname === "/v1/models") {
    return Response.json({
      data: [
        { id: "town/large", max_model_len: 131_072 },
        { id: "town/small", max_model_len: 16_384 },
        { id: "town/broken" },
      ],
    });
  }
  const body = z
    .object({
      model: z.string(),
      stream: z.boolean().optional(),
      tools: z.array(z.unknown()).optional(),
      messages: z.array(z.unknown()),
    })
    .parse(await request.json());
  const refusesExtras =
    body.model === "town/small" &&
    (body.tools?.length ||
      JSON.stringify(body.messages).includes("image_url"));
  if (body.model === "town/broken" || refusesExtras) {
    return Response.json({ error: { message: "not possible" } }, { status: 400 });
  }
  const content = `Answer of ${body.model}`;
  const usage = { prompt_tokens: 1000, completion_tokens: 500, total_tokens: 1500 };
  if (!body.stream) {
    return Response.json({
      id: "1",
      object: "chat.completion",
      created: 1,
      model: body.model,
      choices: [
        { index: 0, message: { role: "assistant", content }, finish_reason: "stop" },
      ],
      usage,
    });
  }
  const chunk = (delta: string, finish: string | null): string =>
    `data: ${JSON.stringify({
      id: "1",
      object: "chat.completion.chunk",
      created: 1,
      model: body.model,
      choices: [{ index: 0, delta: { content: delta }, finish_reason: finish }],
      ...(finish ? { usage } : {}),
    })}\n\n`;
  return new Response(`${chunk(content, null)}${chunk("", "stop")}data: [DONE]\n\n`, {
    headers: { "content-type": "text/event-stream" },
  });
}

async function save(
  data: Parameters<typeof sendTestRequest<typeof access.PATCH>>[0]["data"],
): Promise<Awaited<ReturnType<typeof sendTestRequest<typeof access.PATCH>>>> {
  return await sendTestRequest({
    endpoint: access.PATCH,
    data,
    user: admin,
    toolExecutionContext: undefined,
  });
}

async function callApi(model: string): Promise<{ status: number; body: string }> {
  const body = {
    model,
    messages: [{ role: "user" as const, content: "Hello" }],
  };
  const request = new Request("http://localhost/api/en-US/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify(body),
  });
  const auth = await ApiKeyAuth.authenticateRequest(request, defaultLocale, logger);
  expect(auth?.success).toBe(true);
  const { response } = await V1ChatCompletionsRepository.complete({
    data: body,
    user: auth?.success ? auth.data : customer.user,
    locale: defaultLocale,
    logger,
    request,
    t,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  return { status: response.status, body: await response.text() };
}

async function speak(voice: string): Promise<{ status: number; body: string }> {
  const data = { model: "tts-1", voice, input: "Hello" };
  const request = new Request("http://localhost/api/en-US/v1/audio/speech", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify(data),
  });
  const auth = await ApiKeyAuth.authenticateRequest(request, defaultLocale, logger);
  const { response } = await V1AudioSpeechRepository.speak({
    data,
    user: auth?.success ? auth.data : customer.user,
    locale: defaultLocale,
    logger,
    request,
    t,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  return { status: response.status, body: await response.text() };
}

async function runAgent(
  user: JwtPrivatePayloadType,
  model?: string,
): Promise<Awaited<ReturnType<typeof HeadlessRun.runAndWait>>> {
  return await HeadlessRun.runAndWait({
    user,
    logger,
    locale: defaultLocale,
    t: streamTranslation.scopedT(defaultLocale).t,
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    data: runEndpoints.POST.requestSchema.parse({
      prompt: "Say hello.",
      ...(model ? { model } : { skill: "coder" }),
      excludeMemories: true,
      availableTools: [],
    }),
  });
}

/** Only tables that were empty at the start may be emptied at the end. */
let tablesAreOurs = false;

async function clean(): Promise<void> {
  if (!tablesAreOurs) {
    return;
  }
  await db.delete(ownModels);
  await db.delete(ownModelServers);
  await db.delete(installationModelSettings);
  await reloadInstallationModels();
}

beforeAll(async () => {
  // Decisions of a real installation are never test data.
  expect(await db.select().from(installationModelSettings)).toEqual([]);
  expect(await db.select().from(ownModelServers)).toEqual([]);
  tablesAreOurs = true;
  agentEnv.OPENROUTER_API_KEY ??= "not-a-real-key";
  provider = Bun.serve({ port: 0, hostname: "127.0.0.1", fetch: answer });
  customer = await createE2ECreditUser("approved-models", 500);
  admin = { ...customer.user, roles: [UserPermissionRole.ADMIN] };
}, 60_000);

afterAll(async () => {
  await clean();
  agentEnv.OPENROUTER_API_KEY = originalOpenRouterKey;
  await provider.stop(true);
  await customer.remove();
});

describe("own server", () => {
  const address = (): string => `127.0.0.1:${provider.port}`;

  it("says what is wrong with a key and lists the models of the server", async () => {
    const wrong = await sendTestRequest({
      endpoint: serverTest.POST,
      data: { baseUrl: address(), apiKey: "wrong" },
      user: admin,
      toolExecutionContext: undefined,
    });
    expect(wrong).toMatchObject({
      success: false,
      message: "The server does not accept this key.",
    });
    const right = await sendTestRequest({
      endpoint: serverTest.POST,
      data: { baseUrl: address(), apiKey: KEY },
      user: admin,
      toolExecutionContext: undefined,
    });
    expect(right).toMatchObject({
      success: true,
      data: {
        address: `http://${address()}/v1`,
        offered: [{ remoteId: "town/large", contextWindow: 131_072 }, {}, {}],
      },
    });
  });

  it("only takes models that answer and finds out what they can do", async () => {
    const data = {
      name: "Town hall",
      baseUrl: address(),
      apiKey: KEY,
      models: [
        { remoteId: "town/large", name: "Town Large", inputCost: 1, outputCost: 2 },
        { remoteId: "town/small" },
      ],
    };
    const broken = await sendTestRequest({
      endpoint: ownServers.POST,
      data: { ...data, models: [{ remoteId: "town/broken" }] },
      user: admin,
      toolExecutionContext: undefined,
    });
    expect(broken.success).toBe(false);
    expect(await db.select().from(ownModelServers)).toEqual([]);

    const saved = await sendTestRequest({
      endpoint: ownServers.POST,
      data,
      user: admin,
      toolExecutionContext: undefined,
    });
    expect(saved).toMatchObject({
      success: true,
      data: {
        server: {
          hasKey: true,
          models: [
            { name: "small", usesTools: false, readsImages: false },
            { name: "Town Large", usesTools: true, readsImages: true },
          ],
        },
      },
    });
    serverId = saved.success ? saved.data.server.id : "";
    const [row] = await db.select().from(ownModelServers);
    expect(row.encryptedKey).not.toContain(KEY);
  });

  it("answers an API call and charges the entered cost without markup", async () => {
    const created = await sendTestRequest({
      endpoint: apiKeys.POST,
      data: { name: "test", acceptProviderPolicies: true },
      user: customer.user,
      toolExecutionContext: undefined,
    });
    apiKey = created.success ? created.data.key : "";
    const { status, body } = await callApi("own-model-1");
    expect(body).toContain("Answer of town/large");
    expect(status).toBe(200);
    // 1,000 tokens at 1 USD and 500 at 2 USD per million: 0.002 USD.
    expect(
      z
        .object({ usage: z.object({ credits_charged: z.number() }) })
        .parse(JSON.parse(body))
        .usage.credits_charged,
    ).toBeCloseTo(0.2, 2);
  });

  it("keeps what the administrator enters about location and agreement", async () => {
    const saved = await sendTestRequest({
      endpoint: facts.PATCH,
      data: { provider: serverId, country: "AT", agreement: "signed" },
      user: admin,
      toolExecutionContext: undefined,
    });
    expect(saved).toMatchObject({
      success: true,
      data: { facts: { country: "AT", agreement: "signed", note: null } },
    });
  });
});

describe("approved models", () => {
  it("allows every model until an administrator chooses", async () => {
    const state = await sendTestRequest({
      endpoint: access.GET,
      user: admin,
      toolExecutionContext: undefined,
    });
    expect(state).toMatchObject({ success: true, data: { restricted: false } });
  });

  it("is only for administrators", async () => {
    const state = await sendTestRequest({
      endpoint: access.GET,
      user: customer.user,
      toolExecutionContext: undefined,
    });
    expect(state.success).toBe(false);
  });

  it("needs a default for new chats that everyone may use", async () => {
    const limited = await save({
      onlyApproved: true,
      approved: [{ id: "own-model-1", roles: [UserPermissionRole.ADMIN] }],
    });
    expect(limited).toMatchObject({
      success: false,
      message:
        "New chats need a model that everyone may use. Pick one as default for chat.",
    });
  });

  it("saves the list and refuses a save on top of an older version", async () => {
    const saved = await save({
      onlyApproved: true,
      approved: [
        { id: "own-model-1", roles: [] },
        { id: "own-model-2", roles: [UserPermissionRole.ADMIN] },
      ],
      defaults: { chat: "own-model-1" },
      expectedRevision: "initial",
    });
    expect(saved.success).toBe(true);
    const late = await save({ onlyApproved: false, expectedRevision: "initial" });
    expect(late.success).toBe(false);
  });

  it("refuses another model over the API and names the approved one", async () => {
    const { status, body } = await callApi(NOT_APPROVED);
    expect(status).toBe(404);
    expect(body).toContain("own-model-1");
    expect(body).not.toContain("own-model-2");
  });

  it("says that a voice is not approved, and that an unknown one is unknown", async () => {
    const known = await speak("nova");
    expect(known.status).toBe(404);
    expect(known.body).toContain("approved");
    const unknown = await speak("nobody");
    expect(unknown.status).toBe(404);
    expect(unknown.body).not.toContain("approved");
  });

  it("limits a model to a role, in agent runs too", async () => {
    const refused = await runAgent(customer.user, "own-model-2");
    expect(refused.success).toBe(false);
    expect(refused.success ? "" : refused.message).toContain("Town Large");
    expect(await runAgent(admin, "own-model-2")).toMatchObject({
      success: true,
      data: { text: "Answer of town/small" },
    });
  }, 60_000);

  it("starts agents on the default and never swaps a chosen model", async () => {
    expect(await runAgent(customer.user)).toMatchObject({
      success: true,
      data: { text: "Answer of town/large" },
    });
    const refused = await runAgent(customer.user, NOT_APPROVED);
    expect(refused.success).toBe(false);
    expect(refused.success ? "" : refused.message).toContain("Town Large");
  }, 60_000);

  it("covers models outside the chat list, search included", async () => {
    const refusal = await refuseUnapprovedModel({
      model: IMAGE_UPSCALER,
      user: admin,
      locale: defaultLocale,
    });
    expect(refusal?.message).toContain(IMAGE_UPSCALER.name);
    expect(
      await generateEmbeddingWithCost(
        "text",
        rootlessToolExecutionContext(),
      ),
    ).toBeNull();
  });

  it("lists only approved models to the assistant", async () => {
    const list = await sendTestRequest({
      endpoint: modelList.GET,
      data: {},
      user: customer.user,
      toolExecutionContext: undefined,
    });
    expect(list.success && list.data.models.map(({ id }) => id)).toEqual([
      "own-model-1",
    ]);
  });

  it("keeps the server while new chats start with its model", async () => {
    const remove = async () =>
      await sendTestRequest({
        endpoint: ownServers.DELETE,
        data: { serverId },
        user: admin,
        toolExecutionContext: undefined,
      });
    expect(await remove()).toMatchObject({
      success: false,
      message:
        "New chats start with Town Large. Choose another default model first.",
    });
    expect(
      (await save({ onlyApproved: false, defaults: { chat: null } })).success,
    ).toBe(true);
    expect((await remove()).success).toBe(true);
    const [gone] = await db
      .select()
      .from(ownModels)
      .where(eq(ownModels.place, "own-model-1"));
    expect(gone.name).toBe("Town Large");
    expect(gone.removedAt).not.toBeNull();
    expect((await callApi("own-model-1")).status).toBe(404);
  });
});
