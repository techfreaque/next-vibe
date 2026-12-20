import { createHash } from "node:crypto";

import { z } from "zod";

import { ApiProvider } from "@/vibe/agent/models/models";
import {
  ttsFamily,
  ttsModelDefinitions,
} from "@/vibe/agent/text-to-speech/models";
import { VOICE_CLONE_ROUTES } from "@/vibe/agent/text-to-speech/voices/clone-models";

import { FINANCE_CONFIG } from "./config";
import { dayKey, startOfUtcDay } from "./logic";
import type { FinanceHttp } from "./sources/http";

const ACTIVITY_URL = "https://openrouter.ai/api/v1/activity";
const ANALYTICS_URL = "https://openrouter.ai/api/v1/analytics/query";
const KEYS_URL = "https://openrouter.ai/api/v1/keys";
const MINIMUM_TOLERANCE_USD = 0.01;
const RELATIVE_TOLERANCE = 0.05;
const openRouterVoiceCloneSlugs: ReadonlyMap<string, string> = new Map(
  VOICE_CLONE_ROUTES.filter(
    ({ apiProvider }) => apiProvider === ApiProvider.OPENROUTER,
  ).map(({ id, providerModel }) => [id, providerModel]),
);

const activitySchema = z.object({
  data: z.array(
    z.object({
      // The docs sample shows "2025-08-24"; the live API returns the UTC day
      // bucket as "2026-12-17 00:00:00" (prod 2026-12-18 yTIHzTlI14Sg8oCI).
      date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}(?: 00:00:00)?$/)
        .transform((value) => value.slice(0, 10)),
      model: z.string().min(1),
      model_permaslug: z.string().nullish(),
      usage: z.number(),
      requests: z.number().int().nonnegative(),
    }),
  ),
});
const keySchema = z.object({ data: z.object({ hash: z.string() }) });
const generationActivitySchema = z.object({
  data: z.object({
    data: z.array(
      z.object({
        generation_id: z.string().nullable(),
        credits_usage: z.number(),
      }),
    ),
    metadata: z.object({ truncated: z.boolean() }),
  }),
});

/**
 * OpenRouter can debit the key while a request still has an open local attempt
 * (a $4.50 HappyWan job in the 2026-12-20 spike). Match the provider's paid
 * generations to local IDs without waiting for the customer debit.
 */
export async function reconcileOpenRouterGenerationSpend(
  http: FinanceHttp,
  managementKey: string,
  inferenceKey: string,
  from: Date,
  to: Date,
  loadRecordedIds: (ids: string[], before: Date) => Promise<Set<string>>,
): Promise<
  | { status: "matched"; costUsd: number }
  | { status: "unmatched" }
  | { status: "failed"; httpStatus: number }
> {
  const response = await http({
    url: ANALYTICS_URL,
    method: "POST",
    headers: { Authorization: `Bearer ${managementKey}` },
    rejectRedirects: true,
    body: {
      metrics: ["credits_usage"],
      dimensions: ["generation_id"],
      filters: [
        {
          field: "api_key_id",
          operator: "eq",
          value: createHash("sha256").update(inferenceKey.trim()).digest("hex"),
        },
      ],
      time_range: { start: from.toISOString(), end: to.toISOString() },
    },
  });
  const activity = generationActivitySchema.safeParse(response.json);
  if (
    response.status !== 200 ||
    !activity.success ||
    activity.data.data.metadata.truncated
  ) {
    return { status: "failed", httpStatus: response.status };
  }
  const costs = new Map<string, number>();
  for (const { generation_id: id, credits_usage: cost } of activity.data.data
    .data) {
    if (cost === 0) {
      continue;
    }
    if (!id || cost < 0 || costs.has(id)) {
      return { status: "unmatched" };
    }
    costs.set(id, cost);
  }
  if (costs.size === 0) {
    return { status: "unmatched" };
  }
  const ids = [...costs.keys()];
  const recorded = await loadRecordedIds(ids, to);
  if (ids.some((id) => !recorded.has(id))) {
    return { status: "unmatched" };
  }
  return {
    status: "matched",
    costUsd: [...costs.values()].reduce((total, cost) => total + cost, 0),
  };
}

export interface OpenRouterLedgerCost {
  day: string;
  modelId: string | null;
  ledgerUsd: number;
  absorbedUsd?: number;
}

export const openRouterComparisonSchema = z.object({
  day: z.string(),
  model: z.string(),
  providerUsd: z.number(),
  ledgerUsd: z.number(),
  absorbedUsd: z.number(),
  deltaUsd: z.number(),
  requests: z.number(),
  outsideTolerance: z.boolean(),
});

type OpenRouterComparison = z.output<typeof openRouterComparisonSchema>;
type OpenRouterTotals = Omit<
  OpenRouterComparison,
  "deltaUsd" | "outsideTolerance"
>;

export async function reconcileOpenRouterActivity(
  http: FinanceHttp,
  managementKey: string,
  inferenceKey: string | undefined,
  now: Date,
  days: number,
  loadLedger: (from: Date, to: Date) => Promise<OpenRouterLedgerCost[]>,
  modelSlugs: ReadonlyMap<string, string>,
): Promise<
  | { status: "ok"; from: string; to: string; rows: OpenRouterComparison[] }
  | {
      status: "failed";
      httpStatus: number | null;
      reason:
        | "missing-inference-key"
        | "inference-key-not-visible"
        | "key-verification-failed"
        | "activity-request-failed"
        | "invalid-activity-response"
        | "empty-activity-with-ledger-spend";
      day?: string;
    }
> {
  const trimmedInferenceKey = inferenceKey?.trim();
  if (!trimmedInferenceKey) {
    return {
      status: "failed",
      httpStatus: null,
      reason: "missing-inference-key",
    };
  }
  // The account may also contain development keys. Compare only the key this
  // instance uses for inference, and never fall back to account-wide activity.
  const apiKeyHash = createHash("sha256")
    .update(trimmedInferenceKey)
    .digest("hex");
  const headers = { Authorization: `Bearer ${managementKey}` };
  // An empty activity response does not establish access to this key.
  const keyResponse = await http({
    url: `${KEYS_URL}/${apiKeyHash}`,
    method: "GET",
    headers,
    rejectRedirects: true,
  });
  if (keyResponse.status !== 200) {
    return {
      status: "failed",
      httpStatus: keyResponse.status,
      reason:
        keyResponse.status === 404
          ? "inference-key-not-visible"
          : "key-verification-failed",
    };
  }
  const parsedKey = keySchema.safeParse(keyResponse.json);
  if (!parsedKey.success || parsedKey.data.data.hash !== apiKeyHash) {
    return {
      status: "failed",
      httpStatus: null,
      reason: "key-verification-failed",
    };
  }
  const end = startOfUtcDay(now);
  const start = new Date(end.getTime() - days * FINANCE_CONFIG.dayMs);
  const rows = new Map<string, OpenRouterTotals>();
  const getRow = (day: string, model: string): OpenRouterTotals => {
    const key = `${day}/${model}`;
    const existing = rows.get(key);
    if (existing) {
      return existing;
    }
    const row = {
      day,
      model,
      providerUsd: 0,
      ledgerUsd: 0,
      absorbedUsd: 0,
      requests: 0,
    };
    rows.set(key, row);
    return row;
  };

  const modelAliases = new Map<string, Set<string>>();
  const modelKeys = new Set<string>();
  const daysWithActivity = new Set<string>();
  for (
    let time = start.getTime();
    time < end.getTime();
    time += FINANCE_CONFIG.dayMs
  ) {
    const day = dayKey(new Date(time));
    const response = await http({
      url: `${ACTIVITY_URL}?date=${day}&api_key_hash=${apiKeyHash}`,
      method: "GET",
      headers,
      rejectRedirects: true,
    });
    if (response.status !== 200) {
      return {
        status: "failed",
        httpStatus: response.status,
        reason:
          response.status === 404
            ? "inference-key-not-visible"
            : "activity-request-failed",
        day,
      };
    }
    const parsed = activitySchema.safeParse(response.json);
    if (!parsed.success || parsed.data.data.some((item) => item.date !== day)) {
      return {
        status: "failed",
        httpStatus: null,
        reason: "invalid-activity-response",
        day,
      };
    }
    for (const item of parsed.data.data) {
      const row = getRow(day, item.model);
      row.providerUsd += item.usage;
      row.requests += item.requests;
      if (item.requests > 0 || item.usage !== 0) {
        daysWithActivity.add(day);
      }
      modelKeys.add(`${day}/${item.model}`);
      if (item.model_permaslug) {
        const key = `${day}/${item.model_permaslug}`;
        const aliases = modelAliases.get(key) ?? new Set<string>();
        aliases.add(item.model);
        modelAliases.set(key, aliases);
      }
    }
  }

  for (const row of await loadLedger(start, end)) {
    if (
      row.ledgerUsd + (row.absorbedUsd ?? 0) > 0 &&
      !daysWithActivity.has(row.day)
    ) {
      return {
        status: "failed",
        httpStatus: null,
        reason: "empty-activity-with-ledger-spend",
        day: row.day,
      };
    }
    const slug = row.modelId
      ? (modelSlugs.get(row.modelId) ??
        openRouterVoiceCloneSlugs.get(row.modelId) ??
        row.modelId)
      : "(unattributed)";
    // The speech API sends the voice separately; activity is keyed by the
    // base model. Other routes can have a meaningful suffix in their model ID.
    const model =
      row.modelId !== null && Object.hasOwn(ttsModelDefinitions, row.modelId)
        ? ttsFamily(slug)
        : slug;
    const key = `${row.day}/${model}`;
    const aliases = modelAliases.get(key);
    const canonical =
      !modelKeys.has(key) && aliases?.size === 1
        ? (aliases.values().next().value ?? model)
        : model;
    const totals = getRow(row.day, canonical);
    totals.ledgerUsd += row.ledgerUsd;
    totals.absorbedUsd += row.absorbedUsd ?? 0;
  }

  return {
    status: "ok",
    from: dayKey(start),
    to: dayKey(new Date(end.getTime() - FINANCE_CONFIG.dayMs)),
    rows: [...rows.values()]
      .toSorted(
        (a, b) => a.day.localeCompare(b.day) || a.model.localeCompare(b.model),
      )
      .map((row) => {
        const deltaUsd = row.providerUsd - row.ledgerUsd - row.absorbedUsd;
        const tolerance = Math.max(
          MINIMUM_TOLERANCE_USD,
          Math.abs(row.providerUsd) * RELATIVE_TOLERANCE,
        );
        return {
          ...row,
          deltaUsd,
          outsideTolerance: Math.abs(deltaUsd) > tolerance + Number.EPSILON,
        };
      }),
  };
}
