/**
 * Model Catalog Scan - pure diff + report text.
 * No IO here: takes our catalog refs, upstream listings and fetched prices,
 * returns the report. Unit-tested in diff.test.ts.
 */

import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { parseJsonData } from "next-vibe/core/utils/json";
import { z } from "zod";

import { chatModelDefinitions } from "../../ai-stream/models";
import { imageGenModelDefinitions } from "../../media/image-generation/models";
import { musicGenModelDefinitions } from "../../media/music-generation/models";
import { sttModelDefinitions } from "../../media/speech-to-text/models";
import { ttsModelDefinitions } from "../../media/text-to-speech/models";
import { videoGenModelDefinitions } from "../../media/video-generation/models";
import { ModelUtility } from "../enum";
import type {
  PriceUpdate,
  SettingsUpdate,
} from "../model-prices/providers/base";
import type {
  ModelDefinition,
  ModelProviderConfig,
  ModelProviderConfigTokenBased,
} from "../models";
import {
  ApiProvider,
  calculateTokenCostUsd,
  listedCreditsToUsd,
  PRICE_REFERENCE_INPUT_TOKENS,
  PRICE_REFERENCE_OUTPUT_TOKENS,
  providerUsdToCredits,
} from "../models";
import { cashPerTariffUsd } from "../pricing/provider-margin";
import {
  EMAIL_SECTION_LIMIT,
  OBSERVED_COST_GAP_RATIO,
  OBSERVED_COST_MIN_CREDITS,
  OBSERVED_COST_MIN_SAMPLES,
  OBSERVED_COST_ROUNDING_CREDITS,
  PRICE_CHANGE_SUSPECT_PERCENT,
  PRICE_CHANGE_THRESHOLD_PERCENT,
} from "./constants";
import { scopedTranslation } from "./i18n";
import type {
  CatalogDeprecation,
  CatalogMissingModel,
  CatalogNewModel,
  CatalogObservedCostGap,
  CatalogPriceChange,
  CatalogPriceRise,
  CatalogPriceUnit,
  CatalogReport,
  CatalogTokenPriceRise,
  CatalogUnitPriceRise,
} from "./schema";
import type { UpstreamListing } from "./sources";

export type CatalogRole = "chat" | "image" | "video" | "music" | "tts" | "stt";

export interface CatalogProviderRef {
  modelId: string;
  role: CatalogRole;
  apiProvider: ApiProvider;
  providerModel: string;
  legacy: boolean;
  enabled: boolean;
  contextWindow: number;
  config: ModelProviderConfig;
}

/**
 * Roles each listed provider's model list actually covers. A provider entry
 * outside these roles (e.g. NanoGPT TTS voices, served from another endpoint)
 * is never reported as missing.
 */
const LISTED_ROLES: Partial<Record<ApiProvider, readonly CatalogRole[]>> = {
  [ApiProvider.OPENROUTER]: ["chat", "image", "video", "music"],
  [ApiProvider.VENICE_AI]: ["chat", "image", "video", "music", "tts", "stt"],
  [ApiProvider.NANO_GPT]: ["chat"],
};

function refsFrom(
  role: CatalogRole,
  definitions: Record<string, ModelDefinition>,
): CatalogProviderRef[] {
  const refs: CatalogProviderRef[] = [];
  for (const [modelId, def] of Object.entries(definitions)) {
    const legacy = def.utilities.includes(ModelUtility.LEGACY);
    const enabled = def.enabled !== false || def.enabledWithoutPrice === true;
    for (const config of def.providers) {
      refs.push({
        modelId,
        role,
        apiProvider: config.apiProvider,
        providerModel: config.providerModel,
        legacy,
        enabled,
        contextWindow: def.contextWindow,
        config,
      });
    }
  }
  return refs;
}

/** Every provider entry across all modalities. */
export function collectCatalogRefs(): CatalogProviderRef[] {
  return [
    ...refsFrom("chat", chatModelDefinitions),
    ...refsFrom("image", imageGenModelDefinitions),
    ...refsFrom("video", videoGenModelDefinitions),
    ...refsFrom("music", musicGenModelDefinitions),
    ...refsFrom("tts", ttsModelDefinitions),
    ...refsFrom("stt", sttModelDefinitions),
  ];
}

function knownIdsByProvider(
  refs: readonly CatalogProviderRef[],
): Map<ApiProvider, Set<string>> {
  const map = new Map<ApiProvider, Set<string>>();
  for (const ref of refs) {
    const set = map.get(ref.apiProvider) ?? new Set<string>();
    set.add(ref.providerModel);
    map.set(ref.apiProvider, set);
  }
  return map;
}

/**
 * Provider-agnostic model key: "google/gemini-4.1-x" (OpenRouter, NanoGPT)
 * and "gemini-4-1-x" (Venice) collapse to the same key.
 */
export function normalizeModelKey(id: string): string {
  return (id.split("/").pop() ?? id).toLowerCase().replaceAll(/[._]/g, "-");
}

/** Upstream models created after `since` that no definition references. */
export function findNewModels(
  listings: readonly UpstreamListing[],
  refs: readonly CatalogProviderRef[],
  since: Date,
): CatalogNewModel[] {
  const known = knownIdsByProvider(refs);
  const seen = new Set<string>();
  /**
   * Normalized keys we already serve or already reported, so a mirror of the
   * same model on another provider is not repeated.
   */
  const coveredKeys = new Set(
    refs.map((r) => normalizeModelKey(r.providerModel)),
  );
  const result: CatalogNewModel[] = [];
  for (const listing of listings) {
    if (!listing.ok) {
      continue;
    }
    const knownIds = known.get(listing.apiProvider);
    for (const model of listing.models) {
      const key = `${listing.apiProvider}|${model.id}`;
      if (
        seen.has(key) ||
        knownIds?.has(model.id) ||
        model.kind === "other" ||
        !model.createdAt ||
        model.createdAt < since ||
        // Same model on another provider: only worth a row when uncensored.
        (coveredKeys.has(normalizeModelKey(model.id)) && !model.uncensored)
      ) {
        continue;
      }
      seen.add(key);
      coveredKeys.add(normalizeModelKey(model.id));
      result.push({
        source: listing.source,
        apiProvider: listing.apiProvider,
        providerModel: model.id,
        name: model.name,
        kind: model.kind,
        createdAt: model.createdAt.toISOString(),
        inputUsdPer1M: model.inputUsdPer1M,
        outputUsdPer1M: model.outputUsdPer1M,
        contextWindow: model.contextWindow,
        uncensored: model.uncensored,
      });
    }
  }
  return result.toSorted((a, b) =>
    (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
  );
}

/**
 * Selectable entries whose id is gone from the provider's list. A provider is
 * only judged when every listing for it loaded, so an outage never reads as removal.
 */
export function findMissingUpstream(
  listings: readonly UpstreamListing[],
  refs: readonly CatalogProviderRef[],
): CatalogMissingModel[] {
  const idsByProvider = new Map<ApiProvider, Set<string>>();
  const failed = new Set<ApiProvider>();
  for (const listing of listings) {
    if (!listing.ok) {
      failed.add(listing.apiProvider);
      continue;
    }
    const set = idsByProvider.get(listing.apiProvider) ?? new Set<string>();
    for (const model of listing.models) {
      set.add(model.id);
    }
    idsByProvider.set(listing.apiProvider, set);
  }

  const seen = new Set<string>();
  const result: CatalogMissingModel[] = [];
  for (const ref of refs) {
    const ids = idsByProvider.get(ref.apiProvider);
    const roles = LISTED_ROLES[ref.apiProvider];
    if (
      !ref.enabled ||
      !ids ||
      failed.has(ref.apiProvider) ||
      !roles?.includes(ref.role) ||
      ids.has(ref.providerModel)
    ) {
      continue;
    }
    const key = `${ref.apiProvider}|${ref.providerModel}|${ref.modelId}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push({
      modelId: ref.modelId,
      apiProvider: ref.apiProvider,
      providerModel: ref.providerModel,
      legacy: ref.legacy,
    });
  }
  // Current models first: those need action, legacy ones only cleanup.
  return result.toSorted((a, b) => Number(a.legacy) - Number(b.legacy));
}

/** A stored scan, as far as the comparison below needs it. */
export interface EarlierScan {
  report: Pick<CatalogReport, "missingUpstream" | "sources">;
}

/**
 * Entries that left their provider's list since the last scan that could see
 * it. Each one is an error once: a model that stays unlisted while it still
 * answers (Gemma 4 Uncensored on Venice since 2026-12-01) is known by then.
 * A scan in which the provider's list failed to load proves nothing and is
 * passed over. `earlier` is newest first; without one there is no "since".
 */
export function findNewlyGone(
  missing: readonly CatalogMissingModel[],
  listings: readonly UpstreamListing[],
  earlier: readonly EarlierScan[],
): CatalogMissingModel[] {
  return missing.filter((model) => {
    // A stored report holds the provider as plain text.
    const isSameProvider = (provider: string): boolean =>
      provider === model.apiProvider;
    const names = new Set(
      listings
        .filter((listing) => isSameProvider(listing.apiProvider))
        .map((listing) => listing.source),
    );
    const reference = earlier.find(({ report }) => {
      const seen = report.sources.filter(({ source }) => names.has(source));
      return seen.length > 0 && seen.every(({ ok }) => ok);
    });
    return (
      reference !== undefined &&
      !reference.report.missingUpstream.some(
        (known) =>
          known.apiProvider === model.apiProvider &&
          known.providerModel === model.providerModel &&
          known.modelId === model.modelId,
      )
    );
  });
}

/** Upstream shutdown dates for ids we still reference. */
export function findDeprecations(
  listings: readonly UpstreamListing[],
  refs: readonly CatalogProviderRef[],
): CatalogDeprecation[] {
  const expiring = new Map<string, string>();
  for (const listing of listings) {
    for (const model of listing.models) {
      if (model.expiresAt) {
        expiring.set(`${listing.apiProvider}|${model.id}`, model.expiresAt);
      }
    }
  }
  const seen = new Set<string>();
  const result: CatalogDeprecation[] = [];
  for (const ref of refs) {
    const key = `${ref.apiProvider}|${ref.providerModel}`;
    const expiresAt = expiring.get(key);
    if (!expiresAt || seen.has(`${key}|${ref.modelId}`)) {
      continue;
    }
    seen.add(`${key}|${ref.modelId}`);
    result.push({
      modelId: ref.modelId,
      apiProvider: ref.apiProvider,
      providerModel: ref.providerModel,
      expiresAt,
      legacy: ref.legacy,
    });
  }
  return result.toSorted((a, b) => a.expiresAt.localeCompare(b.expiresAt));
}

function readPriceField(
  config: ModelProviderConfig,
  field: PriceUpdate["field"],
): number | undefined {
  switch (field) {
    case "creditCost":
      return typeof config.creditCost === "number"
        ? config.creditCost
        : undefined;
    case "inputTokenCost":
      return config.inputTokenCost;
    case "outputTokenCost":
      return config.outputTokenCost;
    case "cacheReadTokenCost":
      return "cacheReadTokenCost" in config
        ? config.cacheReadTokenCost
        : undefined;
    case "cacheWriteTokenCost":
      return "cacheWriteTokenCost" in config
        ? config.cacheWriteTokenCost
        : undefined;
    case "cacheWrite1hTokenCost":
      return "cacheWrite1hTokenCost" in config
        ? config.cacheWrite1hTokenCost
        : undefined;
    case "imageOutputTokenCost":
      return "imageOutputTokenCost" in config
        ? config.imageOutputTokenCost
        : undefined;
    case "creditCostPerImage":
      return config.creditCostPerImage;
    case "creditCostPerClip":
      return config.creditCostPerClip;
    case "creditCostPerSecond":
      return config.creditCostPerSecond;
    case "creditCostPerCharacter":
      return config.creditCostPerCharacter;
    case "contextWindow":
    case "maxOutputTokens":
    case "maxContextTokens":
      return undefined;
    default: {
      const exhaustive: never = field;
      return exhaustive;
    }
  }
}

function changePercent(oldValue: number, newValue: number): number {
  if (oldValue === 0) {
    return newValue === 0 ? 0 : 100;
  }
  return Math.round(((newValue - oldValue) / oldValue) * 10_000) / 100;
}

/**
 * Live prices (from the price fetchers) that differ from our definitions by
 * more than the threshold. Missing fields on our side are not reported: the
 * dev-side price updater fills those in.
 */
export function findPriceChanges(
  updates: readonly PriceUpdate[],
  refs: readonly CatalogProviderRef[],
): CatalogPriceChange[] {
  const byProviderModel = new Map<string, CatalogProviderRef>();
  const byRouteId = new Map<string, CatalogProviderRef>();
  for (const ref of refs) {
    byProviderModel.set(
      `${ref.apiProvider}|${ref.providerModel}|${ref.modelId}`,
      ref,
    );
    if (!byRouteId.has(ref.modelId)) {
      byRouteId.set(ref.modelId, ref);
    }
  }

  const seen = new Set<string>();
  const result: CatalogPriceChange[] = [];
  for (const update of updates) {
    let oldValue: number | undefined;
    let providerModel = update.providerModel ?? "";
    if (update.field === "contextWindow") {
      const ref = byRouteId.get(update.modelId);
      oldValue = ref?.contextWindow;
      providerModel = ref?.providerModel ?? providerModel;
    } else {
      const ref = byProviderModel.get(
        `${update.provider}|${providerModel}|${update.modelId}`,
      );
      oldValue = ref ? readPriceField(ref.config, update.field) : undefined;
    }
    if (oldValue === undefined) {
      continue;
    }
    const percent = changePercent(oldValue, update.value);
    if (Math.abs(percent) < PRICE_CHANGE_THRESHOLD_PERCENT) {
      continue;
    }
    const key = `${update.provider}|${providerModel}|${update.modelId}|${update.field}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push({
      modelId: update.modelId,
      apiProvider: update.provider,
      providerModel,
      field: update.field,
      oldValue,
      newValue: update.value,
      changePercent: percent,
      suspect: Math.abs(percent) >= PRICE_CHANGE_SUSPECT_PERCENT,
      source: update.source,
    });
  }
  return result.toSorted(
    (a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent),
  );
}

const TIER_FIELDS = [
  "pricingByResolution",
  "pricingBySize",
  "pricingByQuality",
] as const;
type TierField = (typeof TIER_FIELDS)[number];
const tierPricesSchema = z.record(z.string(), z.number());

function tierPrices(
  config: ModelProviderConfig,
  field: TierField,
): Partial<Record<string, number>> {
  switch (field) {
    case "pricingByResolution":
      return (
        ("pricingByResolution" in config && config.pricingByResolution) || {}
      );
    case "pricingBySize":
      return ("pricingBySize" in config && config.pricingBySize) || {};
    case "pricingByQuality":
      return ("pricingByQuality" in config && config.pricingByQuality) || {};
    default: {
      const exhaustive: never = field;
      return exhaustive;
    }
  }
}

/**
 * The same comparison for resolutions, sizes and qualities with a price of
 * their own. The field names the tier: "pricingByResolution.1080p".
 */
export function findTierPriceChanges(
  updates: readonly SettingsUpdate[],
  refs: readonly CatalogProviderRef[],
): CatalogPriceChange[] {
  const result = new Map<string, CatalogPriceChange>();
  for (const update of updates) {
    const field = TIER_FIELDS.find((name) => name === update.field);
    if (!field) {
      continue;
    }
    const live = tierPricesSchema.safeParse(
      parseJsonData(update.tsLiteral),
    ).data;
    for (const ref of refs) {
      if (
        !live ||
        ref.apiProvider !== update.apiProvider ||
        ref.providerModel !== update.providerModel
      ) {
        continue;
      }
      const listed = tierPrices(ref.config, field);
      for (const [tier, newValue] of Object.entries(live)) {
        const oldValue = listed[tier];
        if (oldValue === undefined) {
          continue;
        }
        const percent = changePercent(oldValue, newValue);
        if (Math.abs(percent) < PRICE_CHANGE_THRESHOLD_PERCENT) {
          continue;
        }
        const change: CatalogPriceChange = {
          modelId: ref.modelId,
          apiProvider: ref.apiProvider,
          providerModel: ref.providerModel,
          field: `${field}.${tier}`,
          oldValue,
          newValue,
          changePercent: percent,
          suspect: Math.abs(percent) >= PRICE_CHANGE_SUSPECT_PERCENT,
          source: update.source,
        };
        result.set(
          [ref.apiProvider, ref.providerModel, ref.modelId, change.field].join(
            "|",
          ),
          change,
        );
      }
    }
  }
  return [...result.values()].toSorted(
    (a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent),
  );
}

/** Prices outside the token rates: what one unit buys. All but the last in credits. */
const UNIT_PRICE_FIELDS: ReadonlyMap<string, CatalogPriceUnit> = new Map([
  ["creditCost", "request"],
  ["creditCostPerImage", "image"],
  ["creditCostPerClip", "clip"],
  ["creditCostPerSecond", "second"],
  ["creditCostPerCharacter", "character"],
  ["imageOutputTokenCost", "imageTokens"],
]);

/** A changed price in USD: most fields outside the token rates hold credits. */
export function priceFieldUsd(field: string, value: number): number {
  const isCredits =
    TIER_FIELDS.some((tier) => field.startsWith(`${tier}.`)) ||
    (field !== "imageOutputTokenCost" && UNIT_PRICE_FIELDS.has(field));
  return isCredits ? listedCreditsToUsd(value) : value;
}

type TokenRateField = Extract<
  PriceUpdate["field"],
  "inputTokenCost" | "outputTokenCost" | "cacheReadTokenCost"
>;

/** Key of a model's use through one provider. */
export const routeUseKey = (modelId: string, apiProvider: string): string =>
  `${modelId}|${apiProvider}`;

/** What the use of one route costs at its provider a day. */
export interface DailyProviderUse {
  usd: number;
  /** The part charged from our list, not from a cost the provider reported. */
  listPricedUsd: number;
}

/** Whether the ledger pools this route with another one of the same model. */
const sharesLedgerSpend = (
  ref: CatalogProviderRef,
  refs: readonly CatalogProviderRef[],
): boolean =>
  // OpenUncensored's reference follows host availability. The ledger pools
  // hosts there and can already include the new tariff.
  ref.apiProvider === ApiProvider.OPENUNCENSORED ||
  refs.some(
    (other) =>
      other.modelId === ref.modelId &&
      other.apiProvider === ref.apiProvider &&
      other.providerModel !== ref.providerModel,
  );

/**
 * Every price that rose, of any kind of model, with a historical spend
 * projection where the reference tariff and spend describe the same route.
 */
export function findPriceRises(
  changes: readonly CatalogPriceChange[],
  refs: readonly CatalogProviderRef[],
  samples: readonly ObservedCostSample[],
  dailyUse: ReadonlyMap<string, DailyProviderUse> | null,
): CatalogPriceRise[] {
  return [
    ...findTokenPriceRises(changes, refs, samples, dailyUse),
    ...findUnitPriceRises(changes, refs, dailyUse),
  ].toSorted((a, b) => (b.ownCostUsdPerDay ?? 0) - (a.ownCostUsdPerDay ?? 0));
}

/** Pictures, videos, songs, voices and recordings: one row per risen price. */
function findUnitPriceRises(
  changes: readonly CatalogPriceChange[],
  refs: readonly CatalogProviderRef[],
  dailyUse: ReadonlyMap<string, DailyProviderUse> | null,
): CatalogUnitPriceRise[] {
  return changes.filter(isUnderPriced).flatMap((change) => {
    const ref = refs.find(
      (candidate) =>
        routeUseKey(candidate.modelId, candidate.apiProvider) ===
          routeUseKey(change.modelId, change.apiProvider) &&
        candidate.providerModel === change.providerModel,
    );
    const tierField = TIER_FIELDS.find((field) =>
      change.field.startsWith(`${field}.`),
    );
    const unit = tierField
      ? ref?.config.creditCostPerSecond === undefined
        ? "image"
        : "second"
      : UNIT_PRICE_FIELDS.get(change.field);
    if (!ref || !unit) {
      return [];
    }
    // The ledger does not say which tier was used, nor how much of a token
    // charge was picture tokens.
    const isMixed =
      unit === "imageTokens" ||
      TIER_FIELDS.some(
        (field) => Object.keys(tierPrices(ref.config, field)).length > 0,
      );
    const use = dailyUse?.get(routeUseKey(ref.modelId, ref.apiProvider));
    return [
      {
        modelId: ref.modelId,
        apiProvider: ref.apiProvider,
        providerModel: ref.providerModel,
        unit,
        tier: tierField ? change.field.slice(tierField.length + 1) : null,
        oldUsd: priceFieldUsd(change.field, change.oldValue),
        newUsd: priceFieldUsd(change.field, change.newValue),
        suspect: change.suspect,
        ownCostUsdPerDay:
          dailyUse === null ||
          isMixed ||
          change.oldValue <= 0 ||
          sharesLedgerSpend(ref, refs)
            ? null
            : round4(
                (use?.listPricedUsd ?? 0) *
                  (change.newValue / change.oldValue - 1) *
                  cashPerTariffUsd(ref.apiProvider),
              ),
      },
    ];
  });
}

function findTokenPriceRises(
  changes: readonly CatalogPriceChange[],
  refs: readonly CatalogProviderRef[],
  samples: readonly ObservedCostSample[],
  dailyUse: ReadonlyMap<string, DailyProviderUse> | null,
): CatalogTokenPriceRise[] {
  return refs.flatMap((ref): CatalogTokenPriceRise[] => {
    const { config } = ref;
    const own = changes.filter(
      (change) =>
        routeUseKey(change.modelId, change.apiProvider) ===
          routeUseKey(ref.modelId, ref.apiProvider) &&
        change.providerModel === ref.providerModel,
    );
    const now = (field: TokenRateField): number | undefined =>
      own.find((change) => change.field === field)?.newValue ??
      readPriceField(config, field);
    const input = now("inputTokenCost");
    const output = now("outputTokenCost");
    if (
      typeof config.creditCost !== "function" ||
      typeof config.inputTokenCost !== "number" ||
      typeof config.outputTokenCost !== "number" ||
      input === undefined ||
      output === undefined ||
      !own.some(isTokenRateRise)
    ) {
      return [];
    }
    const cached = now("cacheReadTokenCost");
    const answers = samples.filter(
      (sample) =>
        sample.modelId === ref.modelId &&
        sample.apiProvider === ref.apiProvider &&
        sample.providerModel === ref.providerModel &&
        sample.promptTokens > 0 &&
        sample.cachedInputTokens <= sample.promptTokens,
    );
    const sum = (
      field: "promptTokens" | "completionTokens" | "cachedInputTokens",
    ): number => answers.reduce((total, answer) => total + answer[field], 0);
    const prompt = sum("promptTokens") || PRICE_REFERENCE_INPUT_TOKENS;
    const completion =
      answers.length > 0
        ? sum("completionTokens")
        : PRICE_REFERENCE_OUTPUT_TOKENS;
    const fromCache = sum("cachedInputTokens");
    const cost = (rates: CatalogTokenPriceRise["oldRates"]): number =>
      (prompt - fromCache) * rates.input +
      fromCache * (rates.cached ?? rates.input) +
      completion * rates.output;
    const oldRates = {
      input: config.inputTokenCost,
      output: config.outputTokenCost,
      cached: readPriceField(config, "cacheReadTokenCost") ?? null,
    };
    const newRates = { input, output, cached: cached ?? null };
    const oldCost = cost(oldRates);
    return [
      {
        modelId: ref.modelId,
        apiProvider: ref.apiProvider,
        providerModel: ref.providerModel,
        oldRates,
        newRates,
        suspect: own.some((change) => change.suspect),
        ownCostUsdPerDay:
          dailyUse === null || sharesLedgerSpend(ref, refs) || oldCost <= 0
            ? null
            : round4(
                (dailyUse.get(routeUseKey(ref.modelId, ref.apiProvider))?.usd ??
                  0) *
                  Math.max(0, cost(newRates) / oldCost - 1) *
                  cashPerTariffUsd(ref.apiProvider),
              ),
      },
    ];
  });
}

const isTokenRateRise = (change: CatalogPriceChange): boolean =>
  isUnderPriced(change) &&
  (change.field === "inputTokenCost" ||
    change.field === "outputTokenCost" ||
    change.field === "cacheReadTokenCost");

const findings = (of: CatalogReport): string[] =>
  [
    ...of.newModels.map((row) => ["new", row.apiProvider, row.providerModel]),
    ...of.priceChanges.map((row) => [
      "price",
      row.modelId,
      row.providerModel,
      row.field,
      row.newValue,
    ]),
    ...of.missingUpstream.map((row) => [
      "missing",
      row.apiProvider,
      row.providerModel,
    ]),
    ...of.deprecations.map((row) => [
      "deprecated",
      row.providerModel,
      row.expiresAt,
    ]),
    ...(of.observedCostGaps ?? []).map((row) => ["cost", row.modelId]),
    ...of.sources
      .filter((source) => !source.ok)
      .map((source) => ["source", source.source]),
  ].map((finding) => finding.join("|"));

/** Whether a report says something the one before it did not. */
export function hasNews(
  report: CatalogReport,
  previous: CatalogReport | undefined,
): boolean {
  const known = new Set(previous ? findings(previous) : []);
  return findings(report).some((finding) => !known.has(finding));
}

// ── Observed cost vs listed price ───────────────────────────────────────────

/** One finished assistant turn as stored (message metadata). */
export interface ObservedCostSample {
  modelId: string;
  apiProvider: ApiProvider;
  providerModel: string;
  promptTokens: number;
  completionTokens: number;
  cachedInputTokens: number;
  cacheWriteTokens: number;
  /** Credits the turn was charged (upstream cost x markup, or listed price) */
  creditCost: number;
}

function median(values: readonly number[]): number {
  const sorted = values.toSorted((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? (sorted[mid] ?? 0)
    : ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;
}

function round4(value: number): number {
  return Math.round(value * 10_000) / 10_000;
}

/** The token-priced config a model's fallback and estimates bill with. */
function listedTokenConfig(
  refs: readonly CatalogProviderRef[],
  sample: ObservedCostSample,
): (CatalogProviderRef & { config: ModelProviderConfigTokenBased }) | null {
  for (const ref of refs) {
    const { config } = ref;
    if (
      ref.role === "chat" &&
      ref.enabled &&
      ref.modelId === sample.modelId &&
      ref.apiProvider === sample.apiProvider &&
      ref.providerModel === sample.providerModel &&
      // The relay provider resells our own price: never the upstream truth.
      ref.apiProvider !== ApiProvider.UNBOTTLED &&
      typeof config.creditCost === "function" &&
      typeof config.inputTokenCost === "number" &&
      typeof config.outputTokenCost === "number"
    ) {
      return { ...ref, config };
    }
  }
  return null;
}

/**
 * Chat models whose turns cost more than their listed token price says.
 * The caller supplies only turns with a single recorded step and attempt,
 * whose route identifies the applicable tariff. The charge is
 * taken back to USD without markup and minus the 0.1-credit round-up, so a
 * model priced exactly right reads as <= 1.
 */
export function findObservedCostGaps(
  samples: readonly ObservedCostSample[],
  refs: readonly CatalogProviderRef[],
): CatalogObservedCostGap[] {
  const byRoute = new Map<
    string,
    { ratios: number[]; listedUsd: number; observedUsd: number }
  >();
  const configs = new Map<string, ReturnType<typeof listedTokenConfig>>();
  for (const sample of samples) {
    if (
      sample.promptTokens <= 0 ||
      sample.creditCost < OBSERVED_COST_MIN_CREDITS ||
      sample.cachedInputTokens + sample.cacheWriteTokens > sample.promptTokens
    ) {
      continue;
    }
    const routeKey = JSON.stringify([
      sample.modelId,
      sample.apiProvider,
      sample.providerModel,
    ]);
    if (!configs.has(routeKey)) {
      configs.set(routeKey, listedTokenConfig(refs, sample));
    }
    const ref = configs.get(routeKey);
    if (!ref) {
      continue;
    }
    const listedUsd = calculateTokenCostUsd(
      ref.config,
      sample.promptTokens,
      sample.completionTokens,
      sample.cachedInputTokens,
      sample.cacheWriteTokens,
    );
    if (listedUsd <= 0) {
      continue;
    }
    const observedUsd =
      (sample.creditCost - OBSERVED_COST_ROUNDING_CREDITS) /
      providerUsdToCredits(1, ref.config);
    const entry = byRoute.get(routeKey) ?? {
      ratios: [],
      listedUsd: 0,
      observedUsd: 0,
    };
    entry.ratios.push(observedUsd / listedUsd);
    entry.listedUsd += listedUsd;
    entry.observedUsd += observedUsd;
    byRoute.set(routeKey, entry);
  }

  const result: CatalogObservedCostGap[] = [];
  for (const [routeKey, entry] of byRoute) {
    const ref = configs.get(routeKey);
    const medianRatio = median(entry.ratios);
    if (
      !ref ||
      entry.ratios.length < OBSERVED_COST_MIN_SAMPLES ||
      medianRatio < OBSERVED_COST_GAP_RATIO
    ) {
      continue;
    }
    result.push({
      modelId: ref.modelId,
      apiProvider: ref.apiProvider,
      providerModel: ref.providerModel,
      samples: entry.ratios.length,
      medianRatio: Math.round(medianRatio * 100) / 100,
      listedUsd: round4(entry.listedUsd),
      observedUsd: round4(entry.observedUsd),
    });
  }
  return result.toSorted((a, b) => b.medianRatio - a.medianRatio);
}

// ── Report text (email body + CLI/AI readable output) ──────────────────────

/** A live tariff above the catalog tariff. Receipt-based billing can already charge the live cost. */
export function isUnderPriced(change: CatalogPriceChange): boolean {
  return change.field !== "contextWindow" && change.newValue > change.oldValue;
}

/** A rise in words: old and new price, and what it costs us until a release. */
export function priceRiseTexts(
  rise: CatalogPriceRise,
  locale: CountryLanguage,
): { prices: string; ownCost: string } {
  const { t } = scopedTranslation.scopedT(locale);
  const usd = (value: number, digits: number): string =>
    new Intl.NumberFormat(stableIntlLocale(locale), {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: digits,
    }).format(value);
  const rates = ({
    input,
    output,
    cached,
  }: CatalogTokenPriceRise["oldRates"]): string =>
    [input, output, ...(cached === null ? [] : [cached])]
      .map((rate) => usd(rate, 6))
      .join(" / ");
  // One character costs too little to read.
  const scale = "unit" in rise && rise.unit === "character" ? 1000 : 1;
  return {
    prices:
      "unit" in rise
        ? `${usd(rise.oldUsd * scale, 6)} → ${usd(rise.newUsd * scale, 6)} ${[t(`reportEmail.riseUnits.${rise.unit}`), ...(rise.tier === null ? [] : [rise.tier])].join(", ")}`
        : `${rates(rise.oldRates)} → ${rates(rise.newRates)} (${t("reportEmail.riseUnits.tokens")})`,
    ownCost:
      rise.ownCostUsdPerDay === null
        ? t("reportEmail.riseCostUnknown")
        : t("reportEmail.riseCost", { cost: usd(rise.ownCostUsdPerDay, 2) }),
  };
}

/** Localized report for the catalog tool and operator mail. */
export function composeReportText(
  report: CatalogReport,
  scannedAt: Date,
  locale: CountryLanguage = defaultLocale,
): { subject: string; body: string } {
  const { t } = scopedTranslation.scopedT(locale);
  const intlLocale = stableIntlLocale(locale);
  const numbers = new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: 4,
  });
  const usd = new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 6,
  });
  const days = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const time = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });
  const number = (value: number): string => numbers.format(value);
  const price = (value: number | null): string =>
    value === null ? "?" : usd.format(value);
  const date = (value: string): string => {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : days.format(parsed);
  };
  const capped = <T>(
    items: readonly T[],
    row: (item: T) => string,
  ): string[] => {
    const lines = items.slice(0, EMAIL_SECTION_LIMIT).map(row);
    if (items.length > EMAIL_SECTION_LIMIT) {
      lines.push(
        `  … ${t("reportEmail.additional", {
          count: number(items.length - EMAIL_SECTION_LIMIT),
        })}`,
      );
    }
    return lines;
  };
  const uncensored = report.newModels.filter((model) => model.uncensored);
  const failedSources = report.sources.filter((source) => !source.ok);
  const costGaps = report.observedCostGaps ?? [];
  const underPriced =
    report.priceChanges.filter(isUnderPriced).length + costGaps.length;
  const subject = `[unbottled] ${t("reportEmail.subject", {
    date: days.format(scannedAt),
    new: number(report.newModels.length),
    changes: number(report.priceChanges.length),
    underPriced:
      underPriced > 0
        ? ` (${t("reportEmail.underPriced", { count: number(underPriced) })})`
        : "",
    gone: number(report.missingUpstream.length),
  })}`;

  const lines = [
    `${t("get.title")} · ${time.format(scannedAt)} UTC`,
    t("reportEmail.since", { date: date(report.newSince) }),
    "",
    `${t("widget.sections.newModels")} (${number(report.newModels.length)}, ${number(uncensored.length)} ${t("widget.metrics.uncensored")})`,
    ...capped(
      report.newModels,
      (model) =>
        `  ${model.uncensored ? "[U] " : ""}${model.kind} ${model.apiProvider}: ${model.providerModel} (${model.name}) ${t("reportEmail.input")} ${price(model.inputUsdPer1M)} ${t("reportEmail.output")} ${price(model.outputUsdPer1M)} ${t("widget.perMillion")}, ${t("widget.context")} ${model.contextWindow === null ? "?" : number(model.contextWindow)}, ${model.createdAt ? date(model.createdAt) : "?"}`,
    ),
    "",
    `${t("reportEmail.rises")} (${number(report.priceRises?.length ?? 0)})`,
    ...capped(report.priceRises ?? [], (rise) => {
      const { prices, ownCost } = priceRiseTexts(rise, locale);
      return `  ${rise.suspect ? `[${t("widget.suspect")}] ` : ""}${rise.modelId} ${rise.apiProvider}: ${prices}, ${ownCost}`;
    }),
    "",
    `${t("widget.sections.priceChanges")} (${number(report.priceChanges.length)}, ≥ ${number(PRICE_CHANGE_THRESHOLD_PERCENT)}%)`,
    ...capped(report.priceChanges, (change) => {
      const format = (value: number): string =>
        change.field === "contextWindow"
          ? number(value)
          : price(priceFieldUsd(change.field, value));
      return `  ${change.suspect ? `[${t("widget.suspect")}] ` : ""}${isUnderPriced(change) ? `[${t("reportEmail.belowLive")}] ` : ""}${change.modelId} ${change.apiProvider} ${change.providerModel} ${change.field}: ${format(change.oldValue)} → ${format(change.newValue)} (${change.changePercent > 0 ? "+" : ""}${number(change.changePercent)}%)`;
    }),
    "",
    `${t("reportEmail.observed")} (${number(costGaps.length)}, ≥ ${number(OBSERVED_COST_GAP_RATIO)}×)`,
    ...capped(
      costGaps,
      (gap) =>
        `  ${gap.modelId} ${gap.apiProvider} ${gap.providerModel}: ${t(
          "reportEmail.observedRow",
          {
            ratio: number(gap.medianRatio),
            samples: number(gap.samples),
            listed: price(gap.listedUsd),
            observed: price(gap.observedUsd),
          },
        )}`,
    ),
    "",
    `${t("widget.sections.missing")} (${number(report.missingUpstream.length)})`,
    ...capped(
      report.missingUpstream,
      (model) =>
        `  ${model.legacy ? `[${t("widget.legacy")}] ` : ""}${model.modelId} ${model.apiProvider} ${model.providerModel}`,
    ),
    "",
    `${t("widget.sections.deprecations")} (${number(report.deprecations.length)})`,
    ...capped(
      report.deprecations,
      (model) =>
        `  ${date(model.expiresAt)} ${model.legacy ? `[${t("widget.legacy")}] ` : ""}${model.modelId} ${model.apiProvider} ${model.providerModel}`,
    ),
    "",
    `${t("widget.sections.sources")} (${number(report.sources.length - failedSources.length)}/${number(report.sources.length)} ${t("widget.ok")})`,
    ...report.sources.map(
      (source) =>
        `  ${source.ok ? t("widget.ok") : t("widget.failed")} ${source.source} ${source.ok ? `${number(source.modelCount)} ${t("widget.models")}` : (source.error ?? "")}`,
    ),
    "",
    t("reportEmail.fullReport", {
      command: "vibe --hermes --thea model-catalog-scan",
    }),
  ];
  return { subject, body: lines.join("\n") };
}
