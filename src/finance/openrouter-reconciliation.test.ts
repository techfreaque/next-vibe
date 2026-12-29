import { describe, expect, it } from "vitest";

import {
  ttsModelDefinitions,
  TtsModelId,
} from "@/vibe/agent/media/text-to-speech/models";
import { PRIMARY_VOICE_CLONE_ROUTE } from "@/vibe/agent/media/text-to-speech/voices/clone-models";

import {
  type OpenRouterLedgerCost,
  reconcileOpenRouterActivity,
  reconcileOpenRouterGenerationSpend,
} from "./openrouter-reconciliation";
import openRouterActivity from "./sources/fixtures/openrouter-activity.json";
import type { FinanceHttp, HttpRequest } from "./sources/http";

const now = new Date("2025-08-26T01:00:00Z");
const inferenceKey = "fixture-inference-key";
const inferenceHash =
  "018e4ce220b29a0d506c5bcf4e480b2a909f90a7902925914f292ba585f9a059";
const keyUrl = `https://openrouter.ai/api/v1/keys/${inferenceHash}`;
const keyResponse = { status: 200, json: { data: { hash: inferenceHash } } };
const model = "openai/gpt-4.1";
const modelSlugs = new Map([["internal-model", "openai/gpt-4.1-2025-04-14"]]);

const unexpectedLedgerRead = async (): Promise<OpenRouterLedgerCost[]> => {
  expect.unreachable("A failed activity response must not be compared");
  return [];
};

describe("OpenRouter generation spend", () => {
  const from = new Date("2026-12-20T13:23:16.149Z");
  const to = new Date("2026-12-20T14:13:30.137Z");

  it("counts a paid generation recorded locally before its customer debit", async () => {
    const result = await reconcileOpenRouterGenerationSpend(
      async ({ body, method, url }) => {
        expect(method).toBe("POST");
        expect(url).toBe("https://openrouter.ai/api/v1/analytics/query");
        expect(body).toMatchObject({
          dimensions: ["generation_id"],
          filters: [
            { field: "api_key_id", operator: "eq", value: inferenceHash },
          ],
          time_range: { start: from.toISOString(), end: to.toISOString() },
        });
        return {
          status: 200,
          json: {
            data: {
              data: [
                { generation_id: "gen-video-pending", credits_usage: 4.5 },
                { generation_id: "gen-chat-completed", credits_usage: 0.0779 },
              ],
              metadata: { truncated: false },
            },
          },
        };
      },
      "fixture-management-key",
      inferenceKey,
      from,
      to,
      async (ids, before) => {
        expect(ids).toEqual(["gen-video-pending", "gen-chat-completed"]);
        expect(before).toEqual(to);
        return new Set(ids);
      },
    );
    expect(result).toEqual({ status: "matched", costUsd: 4.5779 });
  });

  it.each([false, true])(
    "keeps spend unexplained for a foreign generation (truncated=%s)",
    async (truncated) => {
      const result = await reconcileOpenRouterGenerationSpend(
        async () => ({
          status: 200,
          json: {
            data: {
              data: [
                { generation_id: "gen-local", credits_usage: 4.5 },
                { generation_id: "gen-foreign", credits_usage: 0.001 },
              ],
              metadata: { truncated },
            },
          },
        }),
        "fixture-management-key",
        inferenceKey,
        from,
        to,
        async () => {
          expect(truncated).toBe(false);
          return new Set(["gen-local"]);
        },
      );
      expect(result).toEqual(
        truncated ? { status: "failed", httpStatus: 200 } : { status: "unmatched", matchedCostUsd: 4.5 },
      );
    },
  );
});

describe("OpenRouter billing reconciliation", () => {
  it("joins speech voices and clone debits to the models reported by activity", async () => {
    const day = "2025-08-25";
    const voice = TtsModelId.MAI_TR_TR_ELIF;
    const voiceRoute =
      ttsModelDefinitions[voice].providers[0]?.providerModel ?? "";
    expect(voiceRoute).not.toBe("");
    const voiceModel = "microsoft/mai-voice-2.1";
    const clone = PRIMARY_VOICE_CLONE_ROUTE;
    const result = await reconcileOpenRouterActivity(
      async ({ url }) =>
        url === keyUrl
          ? keyResponse
          : {
              status: 200,
              json: {
                data: [
                  {
                    date: day,
                    model: clone.providerModel,
                    usage: 0.086445,
                    requests: 5,
                  },
                  {
                    date: day,
                    model: voiceModel,
                    usage: 0.052294,
                    requests: 4,
                  },
                  {
                    date: day,
                    model: "fixture/other-model:variant",
                    usage: 0.03,
                    requests: 1,
                  },
                ],
              },
            },
      "fixture-key",
      inferenceKey,
      now,
      1,
      async () => [
        { day, modelId: clone.id, ledgerUsd: 0.085845 },
        { day, modelId: voice, ledgerUsd: 0.051744 },
        { day, modelId: "fixture/other-model:variant", ledgerUsd: 0.03 },
      ],
      new Map([[voice, voiceRoute]]),
    );

    expect(result).toMatchObject({
      status: "ok",
      rows: [
        {
          model: clone.providerModel,
          ledgerUsd: 0.085845,
          outsideTolerance: false,
        },
        {
          model: "fixture/other-model:variant",
          ledgerUsd: 0.03,
          outsideTolerance: false,
        },
        { model: voiceModel, ledgerUsd: 0.051744, outsideTolerance: false },
      ],
    });
  });

  it("explains refusals by UTC day without treating their cost as a user debit", async () => {
    const day = "2025-08-25";
    const result = await reconcileOpenRouterActivity(
      async ({ url }) =>
        url === keyUrl
          ? keyResponse
          : { status: 200, json: { data: [{ date: day, model, usage: 0.901217, requests: 42 }] } },
      "fixture-key",
      inferenceKey,
      now,
      1,
      async () => [
        { day, modelId: model, ledgerUsd: 0.851217 },
        { day, modelId: model, ledgerUsd: 0, absorbedUsd: 0.05 },
      ],
      modelSlugs,
    );
    expect(result).toMatchObject({
      status: "ok",
      rows: [{ ledgerUsd: 0.851217, absorbedUsd: 0.05, outsideTolerance: false }],
    });
    if (result.status === "ok") {
      expect(result.rows[0]?.deltaUsd).toBeCloseTo(0, 9);
    }
  });

  it("sums endpoints, joins ledger aliases and keeps both sides of missing evidence by UTC day", async () => {
    const calls: HttpRequest[] = [];
    const http: FinanceHttp = async (request) => {
      calls.push(request);
      if (request.url === keyUrl) {
        return keyResponse;
      }
      const date = new URL(request.url).searchParams.get("date");
      return {
        status: 200,
        // The first endpoint is OpenRouter's documented response sample.
        json:
          date === "2025-08-24"
            ? {
                data: [
                  ...openRouterActivity.data,
                  {
                    ...openRouterActivity.data[0],
                    endpoint_id: "6f749c2c-2a52-4988-aa4e-762d8edc3b64",
                    requests: 2,
                    usage: 0.025,
                  },
                  {
                    ...openRouterActivity.data[0],
                    model: "openai/other-model",
                    model_permaslug: "openai/other-model",
                    requests: 1,
                    usage: 0.2,
                  },
                ],
              }
            : { data: [] },
      };
    };
    const result = await reconcileOpenRouterActivity(
      http,
      "fixture-key",
      inferenceKey,
      now,
      2,
      async (from, to) => {
        expect(from.toISOString()).toBe("2025-08-24T00:00:00.000Z");
        expect(to.toISOString()).toBe("2025-08-26T00:00:00.000Z");
        return [
          { day: "2025-08-24", modelId: "internal-model", ledgerUsd: 0.031 },
          { day: "2025-08-24", modelId: "ledger-only-model", ledgerUsd: 0.2 },
        ];
      },
      modelSlugs,
    );
    expect(calls.map(({ url }) => url)).toEqual([
      keyUrl,
      `https://openrouter.ai/api/v1/activity?date=2025-08-24&api_key_hash=${inferenceHash}`,
      `https://openrouter.ai/api/v1/activity?date=2025-08-25&api_key_hash=${inferenceHash}`,
    ]);
    expect(calls[0]).toMatchObject({
      method: "GET",
      headers: { Authorization: "Bearer fixture-key" },
      rejectRedirects: true,
    });
    expect(result).toMatchObject({
      status: "ok",
      from: "2025-08-24",
      to: "2025-08-25",
      rows: [
        {
          day: "2025-08-24",
          model: "ledger-only-model",
          requests: 0,
          providerUsd: 0,
          ledgerUsd: 0.2,
          deltaUsd: -0.2,
          outsideTolerance: true,
        },
        {
          day: "2025-08-24",
          model,
          requests: 7,
          providerUsd: 0.04,
          ledgerUsd: 0.031,
          outsideTolerance: false,
        },
        {
          day: "2025-08-24",
          model: "openai/other-model",
          providerUsd: 0.2,
          ledgerUsd: 0,
          deltaUsd: 0.2,
          outsideTolerance: true,
        },
      ],
    });
  });

  it("rejects a management key that cannot see the inference key before requesting activity", async () => {
    const calls: string[] = [];
    const result = await reconcileOpenRouterActivity(
      async ({ url }) => {
        calls.push(url);
        return { status: 404, json: null };
      },
      "fixture-key",
      inferenceKey,
      now,
      1,
      async () => {
        expect.unreachable("An unverified key must not be compared");
        return [];
      },
      modelSlugs,
    );
    expect(calls).toEqual([keyUrl]);
    expect(result).toEqual({
      status: "failed",
      httpStatus: 404,
      reason: "inference-key-not-visible",
    });
  });

  it("rejects unsuccessful or out-of-window activity before comparing the ledger", async () => {
    expect(
      await reconcileOpenRouterActivity(
        async ({ url }) =>
          url === keyUrl ? keyResponse : { status: 404, json: null },
        "fixture-key",
        inferenceKey,
        now,
        1,
        unexpectedLedgerRead,
        modelSlugs,
      ),
    ).toEqual({
      status: "failed",
      httpStatus: 404,
      reason: "inference-key-not-visible",
      day: "2025-08-25",
    });
    expect(
      await reconcileOpenRouterActivity(
        async ({ url }) =>
          url === keyUrl
            ? keyResponse
            : { status: 200, json: openRouterActivity },
        "fixture-key",
        inferenceKey,
        now,
        1,
        unexpectedLedgerRead,
        modelSlugs,
      ),
    ).toEqual({
      status: "failed",
      httpStatus: null,
      reason: "invalid-activity-response",
      day: "2025-08-25",
    });
  });

  it("reads the live day bucket format with a midnight time", async () => {
    const result = await reconcileOpenRouterActivity(
      async ({ url }) =>
        url === keyUrl
          ? keyResponse
          : {
              status: 200,
              json: {
                data: [
                  {
                    ...openRouterActivity.data[0],
                    date: "2025-08-25 00:00:00",
                  },
                ],
              },
            },
      "fixture-key",
      inferenceKey,
      now,
      1,
      async () => [
        { day: "2025-08-25", modelId: "internal-model", ledgerUsd: 0.015 },
      ],
      modelSlugs,
    );
    expect(result).toMatchObject({
      status: "ok",
      rows: [
        {
          day: "2025-08-25",
          model,
          requests: 5,
          providerUsd: 0.015,
          ledgerUsd: 0.015,
          outsideTolerance: false,
        },
      ],
    });
  });

  it("fails an empty activity day with positive ledger costs", async () => {
    const result = await reconcileOpenRouterActivity(
      async ({ url }) =>
        url === keyUrl ? keyResponse : { status: 200, json: { data: [] } },
      "fixture-key",
      inferenceKey,
      now,
      1,
      async () => [{ day: "2025-08-25", modelId: model, ledgerUsd: 0.2 }],
      modelSlugs,
    );
    expect(result).toEqual({
      status: "failed",
      httpStatus: null,
      reason: "empty-activity-with-ledger-spend",
      day: "2025-08-25",
    });
  });

  it("fails without an inference key before calling OpenRouter", async () => {
    const result = await reconcileOpenRouterActivity(
      async () =>
        expect.unreachable("Account-wide activity must not be loaded"),
      "fixture-key",
      undefined,
      now,
      1,
      async () => [],
      modelSlugs,
    );
    expect(result).toEqual({
      status: "failed",
      httpStatus: null,
      reason: "missing-inference-key",
    });
  });
});
