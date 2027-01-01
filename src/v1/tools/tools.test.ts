/**
 * /v1/tools: what the list offers, who may call, what a key may never set,
 * the price a caller accepted, and a free media tool from inline picture to
 * signed link. No case reaches a provider.
 */

import { AI_RUN_ALIAS } from "next-vibe/agent/ai-stream/run/constants";
import { getStorageAdapter } from "next-vibe/agent/chat/storage/index";
import { IMAGE_CROP_ALIAS } from "next-vibe/agent/media/image-crop/constants";
import { IMAGE_GEN_ALIAS } from "next-vibe/agent/media/image-generation/constants";
import { ImageGenModelId } from "next-vibe/agent/media/image-generation/models";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { WidgetData } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import { ApiKeyAuth } from "@/api-keys/auth";
import { userApiKeys } from "@/api-keys/db";
import apiKeysEndpoints from "@/api-keys/definition";
import { generateApiKey } from "@/api-keys/keys";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { scopedTranslation } from "../i18n";
import { PRICE_CONFIRMATION_REQUIRED } from "../shared/constants";
import { mockV1Providers } from "../test-providers";
import { V1_AI_RUN_FIELDS, V1_TOOL_ALIASES } from "./constants";
import {
  V1ToolsRepository,
  withSignedLinks,
  withStoredFiles,
} from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

const errorSchema = z.object({
  error: z.object({
    message: z.string(),
    code: z.string().nullable(),
    param: z.string().nullable(),
    credits: z.number().optional(),
  }),
});
const listSchema = z.object({
  data: z.array(
    z.object({
      name: z.string(),
      description: z.string().min(1),
      input_schema: z.object({
        properties: z.record(z.string(), z.looseObject({})),
      }),
    }),
  ),
});

describe("GET /v1/tools", () => {
  it("offers exactly the allowed tools, and only harmless ai-run fields", async () => {
    const out = await V1ToolsRepository.list(defaultLocale, t, logger);
    const { data } = listSchema.parse(await out.response.json());
    expect(data.map((tool) => tool.name)).toEqual([...V1_TOOL_ALIASES]);
    const aiRun = data.find((tool) => tool.name === AI_RUN_ALIAS);
    expect(Object.keys(aiRun?.input_schema.properties ?? {}).toSorted()).toEqual(
      [...V1_AI_RUN_FIELDS].toSorted(),
    );
  });
});

describe("links of this API as input", () => {
  it("become the stored file, whose reader is the key's account", () => {
    const thread = "4b0f3bd8-6d3e-4a4b-9f0e-5a0f5c1d2e3f";
    const link = `https://example.com/api/en-GLOBAL/v1/media/${thread}/a1.png?expires=1&sig=ff`;
    const path = withStoredFiles(link);
    expect(path).toContain(`${thread}`);
    expect(path).not.toContain("/v1/media/");
    expect(path.endsWith("a1.png")).toBe(true);
    expect(withStoredFiles("https://example.com/a.png")).toBe(
      "https://example.com/a.png",
    );
  });
});

describe("POST /v1/tools", () => {
  let paid: TestUser;
  let free: TestUser;
  let paidKey = "";
  let freeKey = "";
  let restoreProviders: (() => void) | undefined;

  function anonymous(): JWTPublicPayloadType {
    return { isPublic: true, leadId: "", roles: [UserPermissionRole.PUBLIC] };
  }

  async function call(
    key: string | undefined,
    tool: string,
    input: Record<string, WidgetData>,
    maxCredits?: number,
  ): Promise<Response> {
    const request = new Request("http://localhost/api/en-US/v1/tools", {
      method: "POST",
      headers: key ? { Authorization: `Bearer ${key}` } : {},
    });
    const auth = await ApiKeyAuth.authenticateRequest(
      request,
      defaultLocale,
      logger,
    );
    const out = await V1ToolsRepository.call({
      data: { tool, input, max_credits: maxCredits },
      user: auth?.success ? auth.data : anonymous(),
      locale: defaultLocale,
      logger,
      request,
      t,
      toolExecutionContext: rootlessToolExecutionContext(),
    });
    return out.response;
  }

  async function errorOf(
    response: Response,
  ): Promise<z.infer<typeof errorSchema>["error"]> {
    return errorSchema.parse(await response.json()).error;
  }

  beforeAll(async () => {
    restoreProviders = mockV1Providers({ nanoGPT: true, replicate: true, falAi: true, modelsLab: true });
    const users = await Promise.all(
      ["paid", "free"].map((name) =>
        createTestUser(`v1-tools-${name}-${crypto.randomUUID()}@example.com`),
      ),
    );
    const [paidResult, freeResult] = users;
    if (!paidResult?.success || !freeResult?.success) {
      expect.unreachable("could not create the test accounts");
    }
    paid = paidResult.data;
    free = freeResult.data;
    const { t: tCredits } = creditsTranslation.scopedT(defaultLocale);
    const funded = await CreditRepository.addUserCredits(
      paid.user.id,
      300,
      "permanent",
      logger,
      tCredits,
    );
    expect(funded.success).toBe(true);
    const created = await sendTestRequest({
      endpoint: apiKeysEndpoints.POST,
      data: { name: "tools", acceptProviderPolicies: true },
      user: paid.user,
      toolExecutionContext: undefined,
    });
    expect(created.success, JSON.stringify(created)).toBe(true);
    paidKey = created.success ? created.data.key : "";
    const generated = generateApiKey();
    await db.insert(userApiKeys).values({
      userId: free.user.id,
      name: "legacy",
      keyPrefix: generated.keyPrefix,
      hashedKey: generated.hashedKey,
    });
    freeKey = generated.plaintext;
  }, 60_000);

  afterAll(async () => {
    for (const account of [paid, free]) {
      if (account) {
        await deleteTestUser(account.user.id);
      }
    }
    restoreProviders?.();
  }, 60_000);

  it("401 without a key, 402 for an account that never paid", async () => {
    const anon = await call(undefined, IMAGE_GEN_ALIAS, { prompt: "x" });
    expect(anon.status).toBe(401);
    expect((await errorOf(anon)).code).toBe("missing_api_key");
    const unpaid = await call(freeKey, IMAGE_GEN_ALIAS, { prompt: "x" });
    expect(unpaid.status).toBe(402);
    expect((await errorOf(unpaid)).code).toBe("paid_plan_required");
  });

  it("refuses tools outside the list and fields the schema hides", async () => {
    const other = await call(paidKey, "cortex-read", { path: "/" });
    expect(other.status).toBe(404);
    expect((await errorOf(other)).code).toBe("tool_not_found");
    for (const field of ["provider", "cwd", "availableTools", "preCalls"]) {
      const hidden = await call(paidKey, AI_RUN_ALIAS, {
        prompt: "x",
        [field]: "x",
      });
      expect(hidden.status).toBe(400);
      expect((await errorOf(hidden)).param).toBe(`input.${field}`);
    }
  });

  it("names the price of a call above max_credits and charges nothing", async () => {
    const refused = await call(
      paidKey,
      IMAGE_GEN_ALIAS,
      // Not the default model: that one first asks for the 18+ consent.
      { prompt: "a kite", model: ImageGenModelId.Z_IMAGE_TURBO },
      0,
    );
    expect(refused.status).toBe(402);
    const error = await errorOf(refused);
    expect(error.code).toBe(PRICE_CONFIRMATION_REQUIRED);
    expect(error.credits).toBeGreaterThan(0);
  });

  it("runs a free media tool on an inline picture and signs its link", async () => {
    const png = await sharp({
      create: { width: 64, height: 64, channels: 3, background: "#c00" },
    })
      .png()
      .toBuffer();
    const done = await call(paidKey, IMAGE_CROP_ALIAS, {
      inputMediaUrl: `data:image/png;base64,${png.toString("base64")}`,
      cropWidth: 32,
      cropHeight: 32,
    });
    const text = await done.text();
    expect(done.status, text).toBe(200);
    expect(text).toContain("/v1/media/");
    expect(text).toContain("sig=");
    expect(JSON.parse(text)).toMatchObject({ credits_charged: 0 });
  });

  it("signs the account's own files and leaves other links as they are", async () => {
    const store = async (owner: TestUser): Promise<string> => {
      const upload = await getStorageAdapter().uploadFile(Buffer.from("x"), {
        filename: "note.txt",
        mimeType: "text/plain",
        threadId: crypto.randomUUID(),
        userId: owner.user.id,
      });
      return upload.url;
    };
    const [own, foreign] = await Promise.all([store(paid), store(free)]);
    const signed = await withSignedLinks(
      { text: `see ${own} and ${foreign}`, links: [foreign] },
      paid.user,
      defaultLocale,
      logger,
      undefined,
    );
    const text = JSON.stringify(signed);
    expect(text.match(/sig=/g)).toHaveLength(1);
    expect(text).not.toContain(own);
    expect(signed).toMatchObject({ links: [foreign] });
  });
});
