/**
 * POST /v1/embeddings - OpenAI embeddings shape over OpenRouter's embeddings
 * API. Gate (key, paid rule, rate limit) -> model + input checks -> credit
 * hold for the input cost -> one upstream call for all inputs ->
 * bill the provider's real cost x markup (listed price when it reports none).
 * Nothing is billed for a failed call.
 */

import "server-only";

import { trackOpenRouterFetch } from "next-vibe/agent/ai-stream/provider-costs/recorder";
import { createFixtureFetch } from "next-vibe/agent/ai-stream/testing/fetch-cache";
import { estimateEmbeddingTokens } from "next-vibe/agent/cortex/embeddings/chunking";
import { agentEnv } from "next-vibe/agent/env";
import { checkMediaBalance } from "next-vibe/agent/media/shared/media-generation";
import { resolveOpenRouterUsageCost } from "next-vibe/agent/media/shared/openrouter-usage-cost";
import {
  extractHeaderRequestId,
  normalizeProviderJobId,
} from "next-vibe/agent/media/shared/provider-job-id";
import { refuseUnapprovedModel } from "next-vibe/agent/models/access/refusal.server";
import {
  ApiProvider,
  listedCostToCredits,
} from "next-vibe/agent/models/models";
import { isOwnerMetered } from "next-vibe/agent/usage-meter/policy";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { StreamingResponse } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  HANDLED_OUTCOME_EXTERNAL_SERVICE_ERROR,
  HANDLED_OUTCOME_HEADER,
} from "next-vibe/realtime/core/proxy-timing";
import { z } from "zod";

import { API_KEY_UPSTREAM_RATE_LIMIT_RETRY_AFTER_SECONDS } from "@/api-keys/constants";
import { recordKeySpend } from "@/api-keys/spend";
import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";
import { runWithApiKeyUsageChannel } from "@/credits/usage-channel-context";

import type { V1T } from "../i18n";
import {
  V1_EMBEDDINGS_ALIAS,
  V1_MAX_EMBEDDING_TOKENS_PER_CALL,
} from "../shared/constants";
import { type V1Error, v1Error } from "../shared/errors";
import { gateApiKeyRequest, type GateResult } from "../shared/gate";
import { v1ErrorFromToolFailure } from "../shared/media";
import { openAiErrorResponse, openAiJson } from "../shared/openai";
import type { V1EmbeddingsPostRequestOutput } from "./definition";
import {
  resolveV1EmbeddingModel,
  V1_EMBEDDING_MODELS,
  type V1EmbeddingModel,
} from "./models";

// eslint-disable-next-line i18next/no-literal-string -- external API URL
const OPENROUTER_EMBEDDINGS_URL = "https://openrouter.ai/api/v1/embeddings";

/** OpenRouter's embeddings response (OpenAI shape plus usage.cost). */
const upstreamSchema = z.object({
  id: z.string().optional(),
  data: z
    .array(z.object({ index: z.number(), embedding: z.array(z.number()) }))
    .optional(),
  usage: z
    .object({
      prompt_tokens: z.number().optional(),
      total_tokens: z.number().optional(),
      cost: z.number().optional(),
    })
    .optional(),
  error: z
    .object({
      message: z.string(),
      code: z.union([z.number(), z.string()]).optional(),
    })
    .optional(),
});

type UpstreamBody = z.infer<typeof upstreamSchema>;

/** The provider's body, or {} when it is not the documented JSON. */
function parseUpstreamBody(text: string): UpstreamBody {
  try {
    const parsed = upstreamSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

/** A vector as OpenAI's encoding_format=base64 sends it: little-endian float32 bytes. */
export function embeddingToBase64(embedding: readonly number[]): string {
  const floats = new Float32Array(embedding);
  return Buffer.from(floats.buffer).toString("base64");
}

/**
 * Upstream USD cost of a successful call: OpenRouter's reported usage.cost,
 * else the reported (or estimated) prompt tokens at the listed price.
 */
export function embeddingUpstreamCostUsd(
  body: UpstreamBody,
  model: V1EmbeddingModel,
  estimatedTokens: number,
): { costUsd: number; reported: boolean } {
  const reported = body.usage?.cost;
  if (
    typeof reported === "number" &&
    Number.isFinite(reported) &&
    reported > 0
  ) {
    return { costUsd: reported, reported: true };
  }
  const tokens = body.usage?.prompt_tokens ?? estimatedTokens;
  return {
    costUsd: (Math.max(1, tokens) * model.usdPerMillionTokens) / 1_000_000,
    reported: false,
  };
}

/** Pre-checks on the inputs: per-item model limit and the per-call total. */
export function checkEmbeddingInputs(
  inputs: readonly string[],
  model: V1EmbeddingModel,
  t: V1T,
): { error: V1Error } | { estimatedTokens: number } {
  let estimatedTokens = 0;
  for (const [index, text] of inputs.entries()) {
    const tokens = estimateEmbeddingTokens(text);
    if (tokens > model.contextLength) {
      return {
        error: v1Error(
          400,
          t("embeddings.errors.inputTooLong", {
            index,
            tokens,
            model: model.id,
            limit: model.contextLength,
          }),
          "invalid_request_error",
          "context_length_exceeded",
          "input",
        ),
      };
    }
    estimatedTokens += tokens;
  }
  if (estimatedTokens > V1_MAX_EMBEDDING_TOKENS_PER_CALL) {
    return {
      error: v1Error(
        400,
        t("embeddings.errors.callTooLarge", {
          tokens: estimatedTokens,
          limit: V1_MAX_EMBEDDING_TOKENS_PER_CALL,
        }),
        "invalid_request_error",
        "max_tokens_per_request",
        "input",
      ),
    };
  }
  return { estimatedTokens };
}

export class V1EmbeddingsRepository {
  static async embed(params: {
    data: V1EmbeddingsPostRequestOutput;
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    request: Request | undefined;
    t: V1T;
    toolExecutionContext: ToolExecutionContext;
  }): Promise<StreamingResponse> {
    const { data, user, locale, logger, request, t } = params;
    const gate = await gateApiKeyRequest(user, request, locale, t, logger);
    if (!gate.ok) {
      return openAiErrorResponse(gate.error);
    }
    const model = resolveV1EmbeddingModel(data.model);
    if (!model) {
      return openAiErrorResponse(
        v1Error(
          404,
          t("embeddings.errors.modelNotFound", { model: data.model }),
          "not_found_error",
          "model_not_found",
          "model",
        ),
      );
    }
    const refusal = await refuseUnapprovedModel({
      model: { ...model, apiProvider: ApiProvider.OPENROUTER },
      alternatives: V1_EMBEDDING_MODELS.map(({ id }) => ({ id, name: id })),
      user: gate.user,
      locale,
    });
    if (refusal) {
      return openAiErrorResponse(
        v1Error(
          404,
          refusal.message,
          "not_found_error",
          "model_not_found",
          "model",
        ),
      );
    }
    const apiKey = agentEnv.OPENROUTER_API_KEY;
    if (!apiKey) {
      return openAiErrorResponse(
        v1Error(
          503,
          t("embeddings.errors.unavailable"),
          "server_error",
          "embeddings_unavailable",
        ),
      );
    }
    if (data.dimensions !== undefined && data.dimensions > model.dimensions) {
      return openAiErrorResponse(
        v1Error(
          400,
          t("embeddings.errors.dimensionsTooLarge", {
            dimensions: data.dimensions,
            model: model.id,
            max: model.dimensions,
          }),
          "invalid_request_error",
          "invalid_dimensions",
          "dimensions",
        ),
      );
    }
    const inputs = typeof data.input === "string" ? [data.input] : data.input;
    const checked = checkEmbeddingInputs(inputs, model, t);
    if ("error" in checked) {
      return openAiErrorResponse(checked.error);
    }
    // The validation heuristic can undercount unusual input. Budget one
    // token per UTF-8 byte plus room for special tokens, up to the largest
    // accepted input per item.
    const reservedTokens = inputs.reduce(
      (total, text) =>
        total + Math.min(model.contextLength, Buffer.byteLength(text) + 2),
      0,
    );
    const requiredCredits = listedCostToCredits(
      (Math.max(1, reservedTokens) * model.usdPerMillionTokens) / 1_000_000,
      ApiProvider.OPENROUTER,
    );
    const balance = await runWithApiKeyUsageChannel(gate.key.id, () =>
      checkMediaBalance(
        gate.user,
        requiredCredits,
        locale,
        logger,
        { id: model.id, apiProvider: ApiProvider.OPENROUTER },
        { reserve: true },
      ),
    );
    if (!balance.success) {
      return openAiErrorResponse(v1ErrorFromToolFailure(balance));
    }
    const { holdId, publicCapReservationId, releaseHold } = balance.data;
    try {
      return await V1EmbeddingsRepository.requestEmbeddings({
        ...params,
        gate,
        model,
        apiKey,
        inputs,
        estimatedTokens: checked.estimatedTokens,
        holdIds: holdId ? [holdId] : undefined,
        publicCapReservationId,
      });
    } finally {
      await releaseHold?.();
    }
  }

  private static async requestEmbeddings(params: {
    data: V1EmbeddingsPostRequestOutput;
    locale: CountryLanguage;
    logger: EndpointLogger;
    t: V1T;
    toolExecutionContext: ToolExecutionContext;
    gate: Extract<GateResult, { ok: true }>;
    model: V1EmbeddingModel;
    apiKey: string;
    inputs: string[];
    estimatedTokens: number;
    holdIds: readonly string[] | undefined;
    publicCapReservationId: string | null | undefined;
  }): Promise<StreamingResponse> {
    const {
      data,
      locale,
      logger,
      t,
      gate,
      model,
      apiKey,
      inputs,
      estimatedTokens,
      holdIds,
      publicCapReservationId,
    } = params;
    // Records the billed call with its generation id and reported cost.
    const fetchImpl = trackOpenRouterFetch(
      createFixtureFetch(params.toolExecutionContext, logger),
      { logger, modelId: model.id },
    );
    let response: Response;
    try {
      response = await fetchImpl(OPENROUTER_EMBEDDINGS_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://unbottled.ai",
          "X-Title": "Unbottled AI",
        },
        body: JSON.stringify({
          model: model.id,
          input: data.input,
          encoding_format: "float",
          ...(data.dimensions !== undefined
            ? { dimensions: data.dimensions }
            : {}),
        }),
        signal: params.toolExecutionContext.abortSignal,
      });
    } catch (error) {
      logger.error("[v1/embeddings] Upstream request failed", {
        model: model.id,
        error: parseError(error).message,
      });
      return openAiErrorResponse(
        v1Error(
          502,
          t("openai.upstreamFailed", { error: parseError(error).message }),
          "server_error",
          "upstream_error",
          null,
          { [HANDLED_OUTCOME_HEADER]: HANDLED_OUTCOME_EXTERNAL_SERVICE_ERROR },
        ),
      );
    }
    const rawText = await response.text().catch(() => "");
    const body = parseUpstreamBody(rawText);
    const vectors = body.data ?? [];
    if (!response.ok || body.error || vectors.length !== inputs.length) {
      return openAiErrorResponse(
        V1EmbeddingsRepository.upstreamError(
          response,
          body,
          rawText,
          model,
          inputs.length,
          vectors.length,
          logger,
          t,
        ),
      );
    }

    const providerJobId =
      extractHeaderRequestId(response.headers, ["x-generation-id"]) ??
      normalizeProviderJobId(body.id);
    const receiptCost = await resolveOpenRouterUsageCost({
      reportedCostUsd: body.usage?.cost,
      response,
      generationId: providerJobId,
      apiKey,
      fetchImpl,
      logger,
      providerModel: model.id,
    });
    const { costUsd, reported } =
      receiptCost !== undefined
        ? { costUsd: receiptCost, reported: true }
        : embeddingUpstreamCostUsd(body, model, estimatedTokens);
    const credits = listedCostToCredits(costUsd, ApiProvider.OPENROUTER);
    const { t: creditsT } = creditsScopedTranslation.scopedT(locale);
    const charged = await runWithApiKeyUsageChannel(gate.key.id, () =>
      CreditRepository.deductCreditsForFeature(
        gate.user,
        credits,
        V1_EMBEDDINGS_ALIAS,
        logger,
        creditsT,
        locale,
        {
          modelId: model.id,
          apiProvider: ApiProvider.OPENROUTER,
          // Marks the recorded generation attempt as charged (provider-costs).
          providerJobId,
        },
        {
          upstreamCostUsd: reported ? costUsd : 0,
          fallbackCostUsd: reported ? 0 : costUsd,
          upstreamProvider: null,
          billingBasis: reported ? "upstream_cost" : "token_price",
        },
        holdIds,
        publicCapReservationId,
      ),
    );
    if (!charged.success) {
      // Preserve a completed response when settlement fails and log its cost.
      logger.error("[v1/embeddings] Charge failed after a successful call", {
        userId: gate.user.id,
        model: model.id,
        credits,
        reason: charged.message,
      });
    } else if (!isOwnerMetered(gate.user)) {
      await recordKeySpend(gate.key.id, charged.data.charged, logger);
    }

    const promptTokens = body.usage?.prompt_tokens ?? estimatedTokens;
    const encodeBase64 = data.encoding_format === "base64";
    const creditsCharged = charged.success ? charged.data.charged : 0;
    return openAiJson(
      {
        object: "list",
        data: vectors
          .toSorted((a, b) => a.index - b.index)
          .map((vector) => ({
            object: "embedding",
            index: vector.index,
            embedding: encodeBase64
              ? embeddingToBase64(vector.embedding)
              : vector.embedding,
          })),
        model: model.id,
        usage: {
          prompt_tokens: promptTokens,
          total_tokens: body.usage?.total_tokens ?? promptTokens,
        },
        credits_charged: creditsCharged,
      },
      200,
      { "X-Credits-Charged": String(creditsCharged) },
    );
  }

  /** The provider's failure as a /v1 error: its 4xx pass through, the rest is 502. */
  private static upstreamError(
    response: Response,
    body: UpstreamBody,
    rawText: string,
    model: V1EmbeddingModel,
    expected: number,
    received: number,
    logger: EndpointLogger,
    t: V1T,
  ): V1Error {
    const message =
      body.error?.message ?? (rawText.slice(0, 300) || response.statusText);
    logger.error("[v1/embeddings] Upstream returned no embeddings", {
      model: model.id,
      status: response.status,
      expected,
      received,
      body: rawText.slice(0, 500),
    });
    if (response.status === 429) {
      return v1Error(
        429,
        t("openai.upstreamRateLimited", { error: message }),
        "rate_limit_error",
        "rate_limit_exceeded",
        null,
        {
          "Retry-After":
            response.headers.get("retry-after") ??
            String(API_KEY_UPSTREAM_RATE_LIMIT_RETRY_AFTER_SECONDS),
        },
      );
    }
    if (response.status === 400 || response.status === 413) {
      return v1Error(
        400,
        t("embeddings.errors.rejected", { error: message }),
        "invalid_request_error",
        "invalid_request",
        "input",
      );
    }
    return v1Error(
      502,
      t("openai.upstreamFailed", { error: message }),
      "server_error",
      "upstream_error",
      null,
      { [HANDLED_OUTCOME_HEADER]: HANDLED_OUTCOME_EXTERNAL_SERVICE_ERROR },
    );
  }
}
