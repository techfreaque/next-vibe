/**
 * Abstract base class for all price fetchers.
 * Each provider extends this and implements fetch().
 */

import type { EndpointLogger } from "next-vibe/logger/types";

import { CREDIT_VALUE_USD } from "@/products/constants";

import type { Modality } from "../../enum";
import type { ApiProvider } from "../../models";
import type { TokenTariff } from "../../pricing/token-tariffs";

export interface ModalityUpdate {
  modelId: string;
  name: string;
  provider: ApiProvider;
  /** enum key for locating the model block (e.g. "GPT_5_2_PRO") */
  enumKey: string;
  inputs: Modality[];
  outputs: Modality[];
  source: string;
  /** Confirms a route is available without replacing model-wide modalities. */
  verifyOnly?: boolean;
}

export interface PriceUpdate {
  modelId: string;
  name: string;
  provider: ApiProvider;
  field:
    | "creditCost"
    | "creditCostPerImage"
    | "creditCostPerClip"
    | "creditCostPerSecond"
    | "creditCostPerCharacter"
    | "inputTokenCost"
    | "outputTokenCost"
    | "cacheReadTokenCost"
    | "cacheWriteTokenCost"
    | "cacheWrite1hTokenCost"
    | "imageOutputTokenCost"
    | "contextWindow"
    /** Longest output one request of THIS route may write (not a price). */
    | "maxOutputTokens"
    /** Context window of THIS route when below the model's (not a price). */
    | "maxContextTokens";
  value: number;
  source: string;
  /** providerModel string for locating the block in models.ts (undefined for contextWindow) */
  providerModel?: string;
  /** enum key for contextWindow updates (e.g. "GPT_5_2_PRO") */
  enumKey?: string;
}

/** Stable, readable registry literal used by both refresh paths. */
export function tariffLiteral(tiers: readonly TokenTariff[]): string {
  if (!tiers.length) {
    return "[]";
  }
  const entries = tiers.map((tier) => {
    const fields = Object.entries(tier).filter(
      ([, value]) => value !== undefined,
    );
    return `          {\n${fields
      .map(([key, value]) => `            ${key}: ${value},`)
      .join("\n")}\n          },`;
  });
  return `[\n${entries.join("\n")}\n        ]`;
}

/**
 * Upstream price of a billable tool (web search). `usdPerRequest` is the
 * provider's own price per request before our markup. The repository patches
 * the base-cost constant `constName` in products/repository-client.ts so tool
 * credit costs follow the provider.
 */
export interface ToolPriceUpdate {
  /** Stable ledger id (TOOL_COST_PROVIDERS[...].modelId) */
  toolId: string;
  usdPerRequest: number;
  source: string;
}

/** Live tariff of one host our requests are pinned to (verified-endpoints.ts). USD per 1M tokens. */
export interface HostTariffUpdate {
  model: string;
  slug: string;
  input: number;
  output: number;
  cached: number;
  source: string;
}

export interface PriceFailure {
  modelId: string;
  provider: ApiProvider;
  reason: string;
}

/** Update for array/object settings fields on provider configs (e.g. supportedDurations, pricingByResolution) */
export interface SettingsUpdate {
  /** Disambiguates routes sharing a vendor model id. */
  enumKey?: string;
  apiProvider?: ApiProvider;
  /** The providerModel string to locate the block in models.ts */
  providerModel: string;
  /** Field name to insert/update (e.g. "supportedDurations", "pricingByResolution") */
  field: string;
  /** TypeScript literal value to write (e.g. '["5", "10"]' or '{ "720p": 10, "1080p": 15 }') */
  tsLiteral: string;
  source: string;
}

/**
 * Add or update a provider entry in a model's `providers[]` array.
 * Used by the Unbottled fetcher to dynamically manage UNBOTTLED entries.
 * All cost fields are already marked up (30%) by the fetcher.
 */
export interface ProviderEntryOperation {
  /** "add" inserts a new entry; "remove" deletes an existing entry; "update" rewrites an existing UNBOTTLED entry in-place */
  action: "add" | "remove" | "update";
  /** The role/category this model belongs to (chat, image-gen, etc.) */
  role: string;
  /** Enum key of the model definition (e.g. "GPT_5_4") */
  enumKey: string;
  /** The model ID value (e.g. "gpt-54") */
  modelId: string;
  /** API provider for the entry */
  provider: ApiProvider;
  /** Provider model string for the entry */
  providerModel: string;
  /** Source for the update comment */
  source: string;
  // Cost fields (already marked up):
  inputTokenCost?: number;
  outputTokenCost?: number;
  cacheReadTokenCost?: number;
  cacheWriteTokenCost?: number;
  cacheWrite1hTokenCost?: number;
  pricingTiers?: readonly TokenTariff[];
  imageOutputTokenCost?: number;
  creditCostPerImage?: number;
  creditCostPerClip?: number;
  creditCostPerSecond?: number;
  creditCostPerCharacter?: number;
  creditCost?: number;
  // Non-cost fields copied verbatim from primary provider:
  defaultDurationSeconds?: number;
  minDurationSeconds?: number;
  maxDurationSeconds?: number;
  supportedDurations?: readonly string[];
  supportedResolutions?: readonly string[];
  supportedAspectRatios?: readonly string[];
  supportedSizes?: readonly string[];
  supportedQualities?: readonly string[];
  pricingByResolution?: Partial<Record<string, number>>;
  pricingBySize?: Partial<Record<string, number>>;
  pricingByQuality?: Partial<Record<string, number>>;
}

export interface ProviderPriceResult {
  provider: string;
  modelsFound: number;
  modelsUpdated: number;
  updates: PriceUpdate[];
  modalityUpdates?: ModalityUpdate[];
  settingsUpdates?: SettingsUpdate[];
  /** Upstream prices of billable tools (web search) */
  toolPriceUpdates?: ToolPriceUpdate[];
  /** Tariffs of the exact hosts a request is pinned to */
  hostTariffUpdates?: HostTariffUpdate[];
  /** Operations to add/remove provider entries in model definitions */
  providerEntryOps?: ProviderEntryOperation[];
  failures: PriceFailure[];
  error?: string;
  /**
   * API providers whose data could NOT be fetched this run (network error,
   * non-200, timeout). When a fetcher returns an `error`, it lists the
   * ApiProvider(s) it is responsible for here so the disable logic can tell
   * a transient outage apart from a model that is genuinely absent upstream.
   * A model whose primary provider is in this set is NEVER auto-disabled on
   * this run - its prior verified state is preserved.
   */
  failedApiProviders?: ApiProvider[];
}

/**
 * Round a price UP to `decimals` places. Listed prices feed pre-flight credit
 * checks and non-OpenRouter billing, so rounding down would undercharge
 * (e.g. a $0.0036/M cache read must not become $0). The epsilon absorbs
 * float noise like 0.9000000000000001 so exact prices never gain a step.
 */
export function roundUpPrice(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  if (value === 0) {
    return 0;
  }
  const rounded = Math.ceil(value * factor - 1e-6);
  return (value > 0 ? Math.max(1, rounded) : rounded) / factor;
}

export abstract class PriceFetcher {
  abstract readonly providerName: string;

  abstract fetch(logger: EndpointLogger): Promise<ProviderPriceResult>;

  protected usdToCredits(usd: number): number {
    const raw = usd / CREDIT_VALUE_USD;
    const rounded = roundUpPrice(raw, 4);
    return rounded % 1 === 0 ? Math.round(rounded) : rounded;
  }

  /**
   * Like usdToCredits, but rounds to significant digits instead of 4 decimals.
   * Per-character and per-second prices are tiny (e.g. $0.0017/1K chars =
   * 0.00017 credits/char); 4-decimal rounding would turn them into 0.0002.
   */
  protected usdToCreditsPrecise(usd: number, significantDigits = 4): number {
    return Number((usd / CREDIT_VALUE_USD).toPrecision(significantDigits));
  }
}
