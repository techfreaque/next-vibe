/**
 * NanoGPT day totals: the per-request receipt (GET /usage/requests/:id) only
 * lives 24 hours and answers 404 for some billed requests and for every
 * request it never billed (prod 2026-12-14..18: 46 rows ended "failed" with
 * HTTP 404, 3 of the body-error ones did get receipts). A 404 alone never
 * says the cost was zero. The key's usage rollup (GET /api/v1/usage,
 * group_by=day,model) counts every billable request per model per UTC day,
 * so once the day and its receipt windows are closed, the rows a receipt
 * never settled are reconciled against it:
 *
 *  - billable requests <= rows with a receipt or a customer debit: none of
 *    the unresolved rows was billed (cost 0, proven by the day total);
 *  - otherwise the missing requests were billed: each unresolved row gets
 *    its share of the model-day's average net cost, the model-day total of
 *    the absorbed cost matches the wallet.
 */

import "server-only";

import { coreEnv } from "next-vibe/core/env";
import { Environment } from "next-vibe/env/env-util";
import { z } from "zod";

import { resolveWalletProviderApiKey } from "../../env";
import { ApiProvider } from "../../models/models";
import { chatModelDefinitions } from "../models-definitions";

const usageBucketSchema = z.object({
  date: z.string(),
  model: z.string(),
  requests: z.number().int().nonnegative(),
  netCostUsd: z.number().nonnegative(),
});
const usageSchema = z.object({
  object: z.literal("usage"),
  byDayModel: z.array(usageBucketSchema),
});
const modelsSchema = z.object({
  data: z.array(z.object({ id: z.string(), name: z.string().optional() })),
});

/** One UTC day of the key's billing, per public model label. */
export interface NanoGptDayUsage {
  /** Public label -> billable requests and net USD (after refunds). */
  byLabel: ReadonlyMap<string, { requests: number; netCostUsd: number }>;
  /** Model id we send (`model`) -> public label the rollup uses. */
  labels: ReadonlyMap<string, string>;
}

export type NanoGptDayUsageResult =
  | { kind: "usage"; usage: NanoGptDayUsage }
  | { kind: "failed"; reason: string }
  | { kind: "disabled" };

/** Reads one closed UTC day (YYYY-MM-DD) of the key's usage rollup. */
export async function fetchNanoGptDayUsage(
  day: string,
  options?: { apiKey: string; fetchImpl: typeof globalThis.fetch },
): Promise<NanoGptDayUsageResult> {
  if (!options && coreEnv.NODE_ENV !== Environment.PRODUCTION) {
    return { kind: "disabled" };
  }
  const apiKey = options?.apiKey ?? resolveWalletProviderApiKey("nanoGPT");
  if (!apiKey) {
    return { kind: "failed", reason: "no-api-key" };
  }
  // oxlint-disable-next-line restricted/restricted-syntax -- external NanoGPT billing API
  const fetchImpl = options?.fetchImpl ?? fetch;
  const headers = { Authorization: `Bearer ${apiKey}` };
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external NanoGPT billing API
    const usageResponse = await fetchImpl(
      `https://api.nano-gpt.com/api/v1/usage?from=${day}&to=${day}&group_by=day,model`,
      { headers, signal: AbortSignal.timeout(15_000) },
    );
    if (!usageResponse.ok) {
      await usageResponse.body?.cancel().catch(() => undefined);
      return { kind: "failed", reason: `usage HTTP ${usageResponse.status}` };
    }
    const usage = usageSchema.safeParse(await usageResponse.json());
    if (!usage.success) {
      return { kind: "failed", reason: "usage-unexpected-shape" };
    }
    // oxlint-disable-next-line restricted/no-raw-fetch -- external NanoGPT models API
    const modelsResponse = await fetchImpl(
      "https://nano-gpt.com/api/v1/models?detailed=true",
      { headers, signal: AbortSignal.timeout(15_000) },
    );
    if (!modelsResponse.ok) {
      await modelsResponse.body?.cancel().catch(() => undefined);
      return { kind: "failed", reason: `models HTTP ${modelsResponse.status}` };
    }
    const models = modelsSchema.safeParse(await modelsResponse.json());
    if (!models.success) {
      return { kind: "failed", reason: "models-unexpected-shape" };
    }
    const byLabel = new Map<string, { requests: number; netCostUsd: number }>();
    for (const bucket of usage.data.byDayModel) {
      if (bucket.date !== day) {
        continue;
      }
      const seen = byLabel.get(bucket.model);
      byLabel.set(bucket.model, {
        requests: (seen?.requests ?? 0) + bucket.requests,
        netCostUsd: (seen?.netCostUsd ?? 0) + bucket.netCostUsd,
      });
    }
    const labels = new Map<string, string>();
    for (const model of models.data.data) {
      if (model.name) {
        labels.set(model.id, model.name);
      }
    }
    return { kind: "usage", usage: { byLabel, labels } };
  } catch {
    return { kind: "failed", reason: "transport-error" };
  }
}

export type DayTotalVerdict =
  | {
      kind: "unbilled";
      billableRequests: number;
      knownRequests: number;
    }
  | {
      kind: "billed";
      billableRequests: number;
      knownRequests: number;
      /** How many of the unresolved rows the day total says were billed. */
      billedRows: number;
      /** Share of the model-day's net cost each unresolved row carries. */
      costPerRowUsd: number;
    }
  | { kind: "unknown-model"; providerModel: string };

/** What the catalog knows of a route's label in the usage rollup. */
export interface CatalogRollupLabel {
  label: string;
  /** NanoGPT's own name for the route, not just our display name. */
  fromProvider: boolean;
}

/**
 * A delisted route can still appear in the usage rollup under its former
 * provider label. The catalog retains that label.
 */
export function nanoGptCatalogLabel(
  providerModel: string,
): CatalogRollupLabel | undefined {
  for (const definition of Object.values(chatModelDefinitions)) {
    const route = definition.providers.find(
      (provider) =>
        provider.apiProvider === ApiProvider.NANO_GPT &&
        provider.providerModel === providerModel,
    );
    if (route) {
      return route.usageRollupLabel === undefined
        ? { label: definition.name, fromProvider: false }
        : { label: route.usageRollupLabel, fromProvider: true };
    }
  }
  return undefined;
}

/**
 * The rollup label for a model id: NanoGPT's own list first; for a model it
 * no longer lists, the retained catalog label, unless a listed model claims
 * it. NanoGPT's own former name counts as a listed one does: absent from the
 * day means no requests. A display name proves that only when it is there.
 */
function rollupLabel(
  usage: NanoGptDayUsage,
  providerModel: string,
  catalog: CatalogRollupLabel | undefined,
): string | undefined {
  const listed = usage.labels.get(providerModel);
  if (listed !== undefined || catalog === undefined) {
    return listed;
  }
  if (!catalog.fromProvider && !usage.byLabel.has(catalog.label)) {
    return undefined;
  }
  for (const claimed of usage.labels.values()) {
    if (claimed === catalog.label) {
      return undefined;
    }
  }
  return catalog.label;
}

/**
 * Rollup labels with requests that no listed model claims: a delisted route's
 * former label is one of them.
 */
export function unclaimedRollupLabels(usage: NanoGptDayUsage): string[] {
  const claimed = new Set(usage.labels.values());
  return [...usage.byLabel.keys()].filter((label) => !claimed.has(label));
}

/**
 * What the day total proves for one model's unresolved rows (pure).
 * `knownRequests` = that model-day's rows with a receipt (cost, also 0) or a
 * customer debit; `unresolvedRows` = rows neither settled.
 */
export function judgeDayTotal(
  usage: NanoGptDayUsage,
  providerModel: string,
  knownRequests: number,
  unresolvedRows: number,
  catalog?: CatalogRollupLabel,
): DayTotalVerdict {
  const label = rollupLabel(usage, providerModel, catalog);
  if (label === undefined) {
    return { kind: "unknown-model", providerModel };
  }
  const bucket = usage.byLabel.get(label) ?? { requests: 0, netCostUsd: 0 };
  const billedRows = Math.min(
    unresolvedRows,
    Math.max(0, bucket.requests - knownRequests),
  );
  if (billedRows === 0) {
    return {
      kind: "unbilled",
      billableRequests: bucket.requests,
      knownRequests,
    };
  }
  const averageUsd = bucket.netCostUsd / bucket.requests;
  return {
    kind: "billed",
    billableRequests: bucket.requests,
    knownRequests,
    billedRows,
    costPerRowUsd:
      Math.round(((averageUsd * billedRows) / unresolvedRows) * 1e8) / 1e8,
  };
}
