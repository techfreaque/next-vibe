import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { z } from "zod";

import type { AgentEnvAvailability } from "../env-availability";
import { type Modality, ModelUtility } from "../models/enum";
import {
  ApiProvider,
  filterRoleModels,
  getProviderFundingFactor,
  getProviderPrice,
  getProviderSettlementFactor,
  isModelProviderAvailable,
  isOwnerViewer,
  type ModelDefinition,
  type ModelOptionBase,
  type ModelOptionCreditBased,
  type ModelOptionTokenBased,
  RECEIPT_SETTLED_PROVIDERS,
} from "../models/models";
import {
  type FiltersModelSelection,
  filtersSelectionSchema,
  sharedFilterPropsSchema,
} from "../models/selection";
import { ModelSelectionType } from "../skills/enum";
import {
  chatModelDefinitions,
  ChatModelId,
  chatModelSuccessors,
} from "./models-definitions";
import {
  isAvailableOpenCodeRoute,
  isOpenCodeRoute,
} from "./providers/native-agent/open-code/catalog";
import {
  COMPACT_TRIGGER_MIN,
  getCompactTriggerCap,
} from "./repository/core/constants";

export { chatModelDefinitions, ChatModelId, chatModelSuccessors };
export {
  getProviderSettlementFactor,
  PROVIDER_SETTLEMENT_FACTORS,
} from "../models/models";

/**
 * Featured models by category for use in marketing content, emails, etc.
 */
export const FEATURED_MODELS = {
  // Representative picks per category - used in marketing content and emails
  mainstream: [
    chatModelDefinitions[ChatModelId.CLAUDE_OPUS_5_5].name,
    chatModelDefinitions[ChatModelId.GPT_6_3_ASTRA].name,
    chatModelDefinitions[ChatModelId.GEMINI_4_CARBON].name,
    chatModelDefinitions[ChatModelId.GROK_4_7].name,
  ],
  open: [
    chatModelDefinitions[ChatModelId.KIMI_K3_1_PRO].name,
    chatModelDefinitions[ChatModelId.DEEPSEEK_V4_1_FLASH_1214].name,
    chatModelDefinitions[ChatModelId.GLM_5_3].name,
  ],
  // Enabled + servable only (Venice / NanoGPT), strongest abliterated first.
  uncensored: [
    chatModelDefinitions[ChatModelId.KIMI_K3_1_PRO_UNCENSORED].name,
    chatModelDefinitions[ChatModelId.GLM_5_3_UNCENSORED].name,
    chatModelDefinitions[ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED].name,
    chatModelDefinitions[ChatModelId.UNCENSORED_LM_V1_2].name,
    chatModelDefinitions[ChatModelId.VENICE_UNCENSORED].name,
  ],
} as const;

export type ChatModelOption =
  | (ModelOptionTokenBased & { id: ChatModelId })
  | (ModelOptionCreditBased & { id: ChatModelId });

type ChatProviderConfig = ModelDefinition["providers"][number];

/**
 * Providers that are only ever an ALTERNATE route for a model: aggregators
 * such as OpenUncensored that resell hosts we may also reach directly. They
 * join the availability-aware pool (getChatModelForUser / filterChatModels
 * pick the cheapest CONFIGURED route), but never become the static primary
 * option: that one is availability-blind and drives listed prices and
 * display, so a cheap route on an instance without its key would show a
 * price no turn there can get.
 */
const ROUTE_ONLY_PROVIDERS: ReadonlySet<ApiProvider> = new Set([
  ApiProvider.OPENUNCENSORED,
  // Serves only instances that hold its key; NanoGPT serves all others.
  ApiProvider.COMPUTE_CHEAP,
  // A self-hosted instance's way to unbottled.ai: never a price of our own.
  ApiProvider.UNBOTTLED,
]);

/**
 * Effective representative cost for route ranking: listed reference price
 * multiplied by settlement and funding factors.
 */
export function getEffectiveRoutePrice(p: ChatProviderConfig): number {
  return (
    getProviderPrice(p) *
    getProviderSettlementFactor(p.apiProvider) *
    getProviderFundingFactor(p.apiProvider)
  );
}

/** Absorbs IEEE-754 noise from multiplying tariffs by fractional settlement factors. */
const PRICE_TIE_EPSILON = 1e-12;

function compareEffectivePrices(
  a: ChatProviderConfig,
  b: ChatProviderConfig,
): number {
  const diff = getEffectiveRoutePrice(a) - getEffectiveRoutePrice(b);
  return Math.abs(diff) <= PRICE_TIE_EPSILON ? 0 : diff;
}

/** True for a route the catalog marks `preferred` (serves before cheaper routes). */
function isPreferredRoute(p: ChatProviderConfig): boolean {
  return "preferred" in p && p.preferred === true;
}

/**
 * Routes whose requests settle on the provider's own wire receipt
 * (takeOpenUncensoredCharge: reported USD per attempt, provider-cut attempts
 * absorbed), never on a token tariff. Chat turns, compaction, describe and
 * bridge calls all settle these that way, so every live estimate of what a
 * request costs (turn meter, turn credit limit, holds) prices them the same.
 */
export function settlesOnWireReceipt(route: {
  apiProvider: ApiProvider;
}): boolean {
  return RECEIPT_SETTLED_PROVIDERS.has(route.apiProvider);
}

/**
 * True for a flat-rate plan route (`quotaFirst`): it leads a turn only while
 * its provider's plan quota is above the reserve (getChatModelForUser).
 */
export function isQuotaFirstRoute(p: ChatProviderConfig): boolean {
  return "quotaFirst" in p && p.quotaFirst === true;
}

/**
 * Static primary order: the model's preferred route, then public direct
 * routes, then route-only providers and quota-first plan routes, then
 * admin-only ones; cheapest effective price first within each group (stable,
 * so the definition order breaks price ties). A preferred route-only route is
 * the primary because it is what a configured instance charges; an instance
 * without its key serves a cheaper failover, never a dearer one. A
 * quota-first route is never the primary: it serves only while a plan
 * balance lasts, so it does not determine the public list price.
 */
export function compareStaticPrimaryRoutes(
  a: ChatProviderConfig,
  b: ChatProviderConfig,
): number {
  const group = (p: ChatProviderConfig): number =>
    (p.adminOnly === true ? 4 : 0) +
    (isPreferredRoute(p)
      ? 0
      : ROUTE_ONLY_PROVIDERS.has(p.apiProvider) || isQuotaFirstRoute(p)
        ? 2
        : 1);
  return group(a) - group(b) || compareEffectivePrices(a, b);
}

/**
 * Routing order: cheapest first by effective provider cost, ties keep the definition order (put the preferred route
 * first, e.g. native tool calling).
 */
export function compareRoutesByPrice(
  a: ChatProviderConfig,
  b: ChatProviderConfig,
): number {
  return compareEffectivePrices(a, b);
}

/**
 * A route counts as writing "full length" when it allows the model's own
 * maximum, or at least this many tokens in one request when the model allows
 * more. The longest single steps on prod are long documents written into one
 * tool call (41-53k output tokens, GLM 5.3, 2026-12-04..08); a route below
 * this can cut one that a sibling route of the same model writes in one
 * piece. Above it, a cheaper route keeps winning on price.
 */
export const FULL_LENGTH_OUTPUT_TOKENS = 65_536;

/** Output ceiling advertised by this route, bounded by its total context. */
export function routeMaxOutputTokens(
  def: ModelDefinition,
  provider: ChatProviderConfig,
): number | undefined {
  const limit =
    ("maxOutputTokens" in provider ? provider.maxOutputTokens : undefined) ??
    def.maxOutputTokens;
  return limit === undefined
    ? undefined
    : Math.min(limit, routeContextWindow(def, provider));
}

/** Context window of one route: its own catalog value when smaller, else the model's. */
export function routeContextWindow(
  def: ModelDefinition,
  provider: ChatProviderConfig,
): number {
  const routeLimit =
    "maxContextTokens" in provider ? provider.maxContextTokens : undefined;
  return Math.min(def.contextWindow, routeLimit ?? def.contextWindow);
}

/**
 * True when this route allows less output than the model's declared full
 * length (ModelDefinition.maxOutputTokens), so a long generation can be cut
 * there and not on a sibling route. Only models that declare their own limit
 * are compared: the multi-host uncensored models, where one host's lower cap
 * cut GLM 5.3. A model without one keeps pure price order; for frontier
 * models that order is also what keeps them off OpenRouter, which refuses
 * them (models-routing.test.ts).
 */
export function hasReducedOutputLimit(
  def: ModelDefinition,
  provider: ChatProviderConfig,
): boolean {
  const routeLimit = routeMaxOutputTokens(def, provider);
  if (routeLimit === undefined || def.maxOutputTokens === undefined) {
    return false;
  }
  return routeLimit < Math.min(def.maxOutputTokens, FULL_LENGTH_OUTPUT_TOKENS);
}

/**
 * Routing order of one model: routes that write the model's full length
 * first, then admin-only plan routes (callers drop them for everyone else;
 * `preferred` ranks the public routes, so it never moves an admin's turn off
 * their own subscription), then the catalog's preferred route, then price
 * (compareRoutesByPrice). A cheaper route with a lower output limit stays a
 * failover, so a long document is not cut on it while a full-length route of
 * the same model is configured; cheaper routes are the preferred route's
 * failover.
 */
export function compareRoutesForModel(
  def: ModelDefinition,
): (a: ChatProviderConfig, b: ChatProviderConfig) => number {
  return (a, b) =>
    Number(hasReducedOutputLimit(def, a)) -
      Number(hasReducedOutputLimit(def, b)) ||
    Number(b.adminOnly === true) - Number(a.adminOnly === true) ||
    Number(isPreferredRoute(b)) - Number(isPreferredRoute(a)) ||
    compareRoutesByPrice(a, b);
}

function buildChatOption(
  modelId: ChatModelId,
  def: ModelDefinition,
  provider: ChatProviderConfig,
): ChatModelOption | null {
  if (
    isOpenCodeRoute(provider.providerModel) &&
    (provider.apiProvider !== ApiProvider.NATIVE_AGENT ||
      provider.adminOnly !== true ||
      !isAvailableOpenCodeRoute(provider.providerModel))
  ) {
    return null;
  }
  const contextWindow = routeContextWindow(def, provider);
  const declaredContext =
    "maxContextTokens" in provider ? provider.maxContextTokens : undefined;
  const declaredOutput =
    ("maxOutputTokens" in provider ? provider.maxOutputTokens : undefined) ??
    def.maxOutputTokens;
  if (
    !Number.isSafeInteger(def.contextWindow) ||
    contextWindow <= 1 ||
    (declaredContext !== undefined && !Number.isSafeInteger(declaredContext)) ||
    (declaredOutput !== undefined &&
      (!Number.isSafeInteger(declaredOutput) || declaredOutput <= 0))
  ) {
    return null;
  }
  const base = {
    id: modelId,
    name: def.name,
    provider: def.by,
    apiProvider: provider.apiProvider,
    description: def.description,
    parameterCount: def.parameterCount,
    contextWindow,
    maxOutputTokens: routeMaxOutputTokens(def, provider),
    icon: def.icon,
    providerModel: provider.providerModel,
    utilities: def.utilities,
    supportsTools: def.supportsTools,
    intelligence: def.intelligence,
    content: def.content,
    features: def.features,
    weaknesses: def.weaknesses,
    adminOnly: provider.adminOnly,
    ...(isQuotaFirstRoute(provider) ? { quotaFirst: true as const } : {}),
    // Per-route override: a text-only route of a vision model must take the
    // gap-fill path and stay out of the vision-bridge pool.
    inputs:
      "inputs" in provider && provider.inputs ? provider.inputs : def.inputs,
    outputs: def.outputs,
    voiceMeta: def.voiceMeta,
  } as const;
  if (typeof provider.creditCost === "number") {
    return {
      ...base,
      creditCost: provider.creditCost,
    } satisfies ModelOptionCreditBased & { id: ChatModelId };
  }
  if (typeof provider.inputTokenCost === "number") {
    return {
      ...base,
      creditCost: provider.creditCost,
      inputTokenCost: provider.inputTokenCost,
      outputTokenCost: provider.outputTokenCost,
      cacheReadTokenCost: provider.cacheReadTokenCost,
      cacheWriteTokenCost: provider.cacheWriteTokenCost,
      cacheWrite1hTokenCost: provider.cacheWrite1hTokenCost,
      imageOutputTokenCost: provider.imageOutputTokenCost,
      maxInputTokenCost: provider.maxInputTokenCost,
      longContextPricing: provider.longContextPricing,
      pricingTiers: provider.pricingTiers,
    } satisfies ModelOptionTokenBased & { id: ChatModelId };
  }
  return null;
}

function buildChatModelOptions(): Record<string, ChatModelOption> {
  const result: Record<string, ChatModelOption> = {};
  for (const modelId of Object.values(ChatModelId)) {
    const def = chatModelDefinitions[modelId];
    if (!def) {
      continue;
    }
    // Public providers before admin-only ones, cheapest first within each
    // group. Price alone is not enough: Claude Code is listed at the same
    // token price as OpenRouter, so a price-only sort let the admin-only
    // provider become the primary option and every non-admin request for
    // that model was rejected as FORBIDDEN. Admins get their admin-only
    // provider through getChatModelForUser instead.
    const sortedProviders = [...def.providers].toSorted(
      compareStaticPrimaryRoutes,
    );
    for (const provider of sortedProviders) {
      if (
        provider.creditCostPerClip !== undefined ||
        provider.creditCostPerSecond !== undefined ||
        provider.creditCostPerCharacter !== undefined
      ) {
        continue;
      }
      // First provider wins for primary model id - prevents admin-only
      // providers (e.g. CLAUDE_CODE) from shadowing public providers (OpenRouter).
      if (result[modelId]) {
        continue;
      }
      const option = buildChatOption(modelId, def, provider);
      if (option) {
        // The entry describes the MODEL: a text-only route leading on price
        // (compute.cheap for DeepSeek V4.1 Flash Uncensored) does not make a
        // vision model text-only, since image requests run on its image
        // routes (routeLacksImageInput).
        result[modelId] = { ...option, inputs: def.inputs };
      }
    }
  }
  return result;
}

export const chatModelOptionsIndex: Record<string, ChatModelOption> =
  buildChatModelOptions();

/** One entry per selectable model. The index also keeps historical IDs for display. */
export const chatModelOptions: ChatModelOption[] = Object.values(
  chatModelOptionsIndex,
).filter((model) => !isRetiredChatModel(model.id));

/**
 * Highest compact trigger any selectable model can use: the runtime cap
 * (getCompactTriggerCap) of the largest context window in the catalog.
 * Skill and favorite schemas accept up to this; the runtime clamps each
 * value to the selected model's own cap.
 */
export const MAX_COMPACT_TRIGGER = getCompactTriggerCap(
  Math.max(...chatModelOptions.map((model) => model.contextWindow)),
);

/** Stored compact trigger override for skills and favorites (null = default). */
export const compactTriggerSchema = z
  .number()
  .int()
  .min(COMPACT_TRIGGER_MIN)
  .max(MAX_COMPACT_TRIGGER);

/**
 * All (model, provider) combinations sorted cheapest-first.
 * Used exclusively by filterChatModels so filterRoleModels can pick the cheapest
 * AVAILABLE provider per model (falls back to next provider if cheapest is unconfigured).
 */
function buildChatModelOptionsPool(): ChatModelOption[] {
  const pool: ChatModelOption[] = [];
  for (const modelId of Object.values(ChatModelId)) {
    const def = chatModelDefinitions[modelId];
    if (!def || isRetiredChatModel(modelId)) {
      continue;
    }
    const sortedProviders = [...def.providers].toSorted(
      compareRoutesForModel(def),
    );
    for (const provider of sortedProviders) {
      if (
        provider.creditCostPerClip !== undefined ||
        provider.creditCostPerSecond !== undefined ||
        provider.creditCostPerCharacter !== undefined
      ) {
        continue;
      }
      const option = buildChatOption(modelId, def, provider);
      if (option) {
        pool.push(option);
      }
    }
  }
  return pool;
}

export const chatModelOptionsPool: ChatModelOption[] =
  buildChatModelOptionsPool();

export const ChatModelIdOptions = Object.keys(ChatModelId)
  .filter((key): key is keyof typeof ChatModelId =>
    Object.hasOwn(ChatModelId, key),
  )
  .filter((key) => !isRetiredChatModel(ChatModelId[key]))
  .map((key) => ({
    value: ChatModelId[key],
    label: `models.names.${key}` as const,
  }));

export function getChatModelById(modelId: ChatModelId): ChatModelOption;
export function getChatModelById(
  modelId: ChatModelId | null | undefined,
): ChatModelOption | null;
export function getChatModelById(
  modelId: ChatModelId | null | undefined,
): ChatModelOption | null {
  if (!modelId) {
    return null;
  }
  return (
    chatModelOptionsIndex[modelId] ??
    chatModelOptionsIndex[ChatModelId.KIMI_K3_1_PRO]
  );
}

/** True when the option is a catalog route marked `quotaFirst`. */
export function isQuotaFirstOption(
  option: Pick<ChatModelOption, "id" | "apiProvider" | "providerModel">,
): boolean {
  return (
    chatModelDefinitions[option.id]?.providers.some(
      (p) =>
        p.apiProvider === option.apiProvider &&
        p.providerModel === option.providerModel &&
        isQuotaFirstRoute(p),
    ) ?? false
  );
}

/** hasReducedOutputLimit for a built option (its limit is the route's). */
function optionHasReducedOutputLimit(option: ChatModelOption): boolean {
  const modelLimit = chatModelDefinitions[option.id]?.maxOutputTokens;
  return (
    option.maxOutputTokens !== undefined &&
    modelLimit !== undefined &&
    option.maxOutputTokens < Math.min(modelLimit, FULL_LENGTH_OUTPUT_TOKENS)
  );
}

/**
 * The provider option that serves `modelId` for this user on this instance:
 * the cheapest provider the user may use (admin-only providers such as Claude
 * Code are skipped for non-admins) whose API provider is configured here.
 * Falls back to the static primary option when none qualifies, so the
 * missing-key and admin-only guards still report against the model itself.
 *
 * `isRouteSkipped` (turn setup: routes with an evidenced upstream stall, see
 * providers/route-stall-breaker.ts) passes over a route while a later one
 * still qualifies; when every route is skipped the first one serves anyway.
 *
 * `isQuotaOpen` (turn setup: the provider's plan quota is above its reserve,
 * providers/quota-routes.ts) moves a `quotaFirst` route ahead of every route
 * of the same output length, the `preferred` one included: plan credits that
 * expire unused cost nothing. Without it, or once the quota is at the
 * reserve, the route keeps its price position (the failover of the route it
 * is priced as).
 */
export function getChatModelForUser(
  modelId: ChatModelId,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
  isRouteSkipped?: (option: ChatModelOption) => boolean,
  isQuotaOpen?: (option: ChatModelOption) => boolean,
): ChatModelOption {
  const routes = chatModelRoutesForUser(
    modelId,
    user,
    availability,
    isQuotaOpen,
  );
  return (
    (isRouteSkipped
      ? routes.find((option) => !isRouteSkipped(option))
      : undefined) ??
    routes[0] ??
    getChatModelById(modelId)
  );
}

/** Recovery needs a configured, eligible route, or there is nowhere to send the request. */
export function findChatModelRouteForUser(
  modelId: ChatModelId,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
  isRouteSkipped: (option: ChatModelOption) => boolean,
): ChatModelOption | undefined {
  return chatModelRoutesForUser(modelId, user, availability).find(
    (option) => !isRouteSkipped(option),
  );
}

function chatModelRoutesForUser(
  modelId: ChatModelId,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
  isQuotaOpen?: (option: ChatModelOption) => boolean,
): ChatModelOption[] {
  const isAdmin =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  const pooled = chatModelOptionsPool.filter(
    (option) =>
      option.id === modelId &&
      (option.adminOnly !== true || isAdmin) &&
      isModelProviderAvailable(option, availability),
  );
  const quotaLeads = (option: ChatModelOption): number =>
    isQuotaOpen && isQuotaFirstOption(option) && isQuotaOpen(option) ? 1 : 0;
  // Stable: everything else keeps the pool's order (length, preferred, price).
  return isQuotaOpen
    ? pooled.toSorted(
        (a, b) =>
          Number(optionHasReducedOutputLimit(a)) -
            Number(optionHasReducedOutputLimit(b)) ||
          quotaLeads(b) - quotaLeads(a),
      )
    : pooled;
}

/**
 * Route filter for a request that carries images: true for a text-only route
 * of a vision model (it drops image parts). Passed to getChatModelForUser so
 * an image request runs on the model's image routes, never on another model.
 */
export function routeLacksImageInput(
  option: Pick<ChatModelOption, "inputs">,
): boolean {
  return !option.inputs.includes("image");
}

/**
 * What the model takes on the routes this user can reach. A text-only route
 * that leads text requests on price does not make the model text-only: image
 * requests move to its image routes (routeLacksImageInput).
 */
export function getChatModelInputsForUser(
  option: Pick<ChatModelOption, "id" | "inputs">,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): Modality[] {
  const isAdmin =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  const inputs = new Set<Modality>(option.inputs);
  for (const route of chatModelOptionsPool) {
    if (
      route.id === option.id &&
      (route.adminOnly !== true || isAdmin) &&
      isModelProviderAvailable(route, availability)
    ) {
      for (const input of route.inputs) {
        inputs.add(input);
      }
    }
  }
  return [...inputs];
}

/**
 * What the model takes on any of its routes (the catalog entry), for a route
 * option: a text-only route leading text requests on price still belongs to
 * a vision model whose image requests run on its image routes.
 */
export function getChatModelInputs(
  option: Pick<ChatModelOption, "id" | "inputs">,
): Modality[] {
  return chatModelOptionsIndex[option.id]?.inputs ?? option.inputs;
}

/** True for an id of the chat model catalog. */
export function isChatModelId(id: string): id is ChatModelId {
  return Object.hasOwn(chatModelDefinitions, id);
}

/**
 * The route a price shown to the metered owner must describe: the route
 * their own turn for `modelId` runs on (getChatModelForUser, the server's
 * turn setup resolution, admin-only subscription routes such as Claude Code
 * included). Undefined for every other viewer and for non-chat ids, so those
 * keep the listed price unchanged.
 */
export function getOwnerChatPriceRoute(
  modelId: string,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): ChatModelOption | undefined {
  if (!isOwnerViewer(user) || !isChatModelId(modelId)) {
    return undefined;
  }
  return getChatModelForUser(modelId, user, availability);
}

/**
 * True when at least one route of `modelId` can serve this user on this
 * instance (provider configured or connected, admin-only routes only for
 * admins). False for a model whose only route is UNBOTTLED on an instance
 * without an unbottled inference connection (e.g. the image-output chat
 * models since their OpenRouter routes were removed): such a pick is refused
 * with the model's name instead of being sent to a provider that cannot run it.
 */
export function isChatModelServable(
  modelId: ChatModelId,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): boolean {
  const isAdmin =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  return chatModelOptionsPool.some(
    (option) =>
      option.id === modelId &&
      (option.adminOnly !== true || isAdmin) &&
      isModelProviderAvailable(option, availability),
  );
}

// ============================================================
// CHAT MODEL SELECTION SCHEMA
// ============================================================

export const chatManualModelSelectionSchema = z
  .object({
    selectionType: z.literal(ModelSelectionType.MANUAL),
    manualModelId: z.enum(ChatModelId),
  })
  .merge(sharedFilterPropsSchema);
export type ChatManualModelSelection = z.infer<
  typeof chatManualModelSelectionSchema
>;

/**
 * Chat model selection — a manual pick or a filter-based selection.
 *
 * Declared as an EXPLICIT union of its two component types (not `z.infer` of the
 * discriminated union) and the schema is annotated `z.ZodType<ChatModelSelection>`.
 * This pins `z.output<chatModelSelectionSchema>` to this named type so consumers
 * (definitions embedding it as a field, event-payload Picks over the request/
 * response output) resolve it shallowly instead of re-deriving the discriminated
 * union every time — which exceeds TS's instantiation-depth limit and collapses
 * the field type to `unknown`/`{}`.
 */
export type ChatModelSelection =
  | ChatManualModelSelection
  | FiltersModelSelection;

export const chatModelSelectionSchema: z.ZodType<
  ChatModelSelection,
  ChatModelSelection
> = z.discriminatedUnion("selectionType", [
  chatManualModelSelectionSchema,
  filtersSelectionSchema,
]);

/**
 * A MANUAL pick whose id this bundle does not know. Happens when a browser tab
 * still runs a bundle from before a model-catalog refresh and the server
 * returns a newer id. Degrades to filter-based auto-selection with the same
 * filter/sort props instead of failing the whole response.
 */
const unknownManualChatModelSelectionSchema = z
  .object({
    selectionType: z.literal(ModelSelectionType.MANUAL),
    manualModelId: z.string(),
  })
  .merge(sharedFilterPropsSchema)
  .transform((selection): FiltersModelSelection => ({
    selectionType: ModelSelectionType.FILTERS,
    intelligenceRange: selection.intelligenceRange,
    priceRange: selection.priceRange,
    contentRange: selection.contentRange,
    sortBy: selection.sortBy,
    sortDirection: selection.sortDirection,
    sortBy2: selection.sortBy2,
    sortDirection2: selection.sortDirection2,
  }));

/**
 * RESPONSE-side chat model selection: strict schema first, then the unknown-id
 * fallback above. Never use for request fields - an unknown id sent TO the
 * server is a real error, not version skew.
 */
export const chatModelSelectionResponseSchema: z.ZodType<ChatModelSelection> =
  z.union([chatModelSelectionSchema, unknownManualChatModelSelectionSchema]);

// ============================================================
// LEGACY → SUCCESSOR RESOLUTION
// ============================================================

/** True when the model is flagged ModelUtility.LEGACY (hidden from pickers, still resolvable). */
export function isLegacyChatModel(modelId: ChatModelId): boolean {
  const def = chatModelDefinitions[modelId];
  if (!def) {
    return false;
  }
  return def.utilities.includes(ModelUtility.LEGACY);
}

/** Retired IDs remain readable in saved chats but have no callable route. */
export function isRetiredChatModel(modelId: ChatModelId): boolean {
  const def = chatModelDefinitions[modelId];
  return def?.enabled === false && def.enabledWithoutPrice !== true;
}

/**
 * Follow the legacy → successor chain to the current model. Returns the input
 * id unchanged for current models and for legacy models without a successor.
 * Pure + static: callers that must honour provider availability use
 * filterChatModels / resolveChatModelForUser, which fall back to the legacy id
 * when its successor cannot be served.
 */
export function resolveChatModelSuccessor(modelId: ChatModelId): ChatModelId {
  let current = modelId;
  const seen = new Set<ChatModelId>([current]);
  let next = chatModelSuccessors[current];
  while (next && !seen.has(next)) {
    seen.add(next);
    current = next;
    next = chatModelSuccessors[current];
  }
  return current;
}

/**
 * Resolve an explicitly chosen model id for a user: legacy ids map to their
 * successor when the successor is servable for this user/env, otherwise the
 * original id is kept (no silent swap to an unrelated model).
 */
export function resolveChatModelForUser(
  modelId: ChatModelId,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): ChatModelId {
  const successorId = resolveChatModelSuccessor(modelId);
  if (successorId === modelId) {
    return modelId;
  }
  const best = getBestChatModel(
    { selectionType: ModelSelectionType.MANUAL, manualModelId: modelId },
    user,
    availability,
  );
  return best && (best.id === successorId || best.id === modelId)
    ? best.id
    : modelId;
}

// ============================================================
// CHAT MODEL RESOLUTION
// ============================================================

/** Selection shape accepted by filterRoleModels (any role). */
type RoleModelSelection = NonNullable<Parameters<typeof filterRoleModels>[1]>;

/**
 * filterRoleModels with legacy → successor resolution for MANUAL picks.
 * Works for every pool whose ids are chat model ids (chat + vision bridges):
 * a MANUAL pick of a legacy model resolves to its successor when the successor
 * is in this pool and servable; otherwise the legacy model itself when it
 * still runs, else nothing (never another model).
 */
export function filterRoleModelsWithSuccessor<TOption extends ModelOptionBase>(
  pool: TOption[],
  selection: RoleModelSelection | null | undefined,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): TOption[] {
  const manualId =
    selection?.selectionType === ModelSelectionType.MANUAL
      ? selection.manualModelId
      : undefined;
  const chatId = manualId
    ? z.enum(ChatModelId).safeParse(manualId).data
    : undefined;
  if (selection && chatId) {
    const successorId = resolveChatModelSuccessor(chatId);
    const targetId: string = successorId;
    if (successorId !== chatId && pool.some((m) => m.id === targetId)) {
      const viaSuccessor = filterRoleModels(
        pool,
        { ...selection, manualModelId: successorId },
        user,
        availability,
      );
      if (viaSuccessor[0]?.id === targetId) {
        return viaSuccessor;
      }
    }
  }
  return filterRoleModels(pool, selection, user, availability);
}

/**
 * Get all chat models matching a selection. A MANUAL pick yields only its own
 * routes (empty when it cannot run here), never a filter match.
 * MANUAL picks of a legacy model resolve to its successor first; when the
 * successor is not servable the legacy model itself is used if it still is.
 */
export function filterChatModels(
  selection: ChatModelSelection,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): ChatModelOption[] {
  const pool = availability.unbottledForce
    ? chatModelOptionsPool.filter(
        (m) => m.apiProvider === ApiProvider.UNBOTTLED,
      )
    : chatModelOptionsPool;
  // Native agents run tools on the host: only an explicit pick or its
  // catalog successor can choose one, never an automatic fallback.
  const manualId =
    selection.selectionType === ModelSelectionType.MANUAL
      ? selection.manualModelId
      : undefined;
  const successorId = manualId
    ? resolveChatModelSuccessor(manualId)
    : undefined;
  return filterRoleModelsWithSuccessor(
    pool,
    selection,
    user,
    availability,
  ).filter(
    (model) =>
      model.apiProvider !== ApiProvider.NATIVE_AGENT ||
      model.id === manualId ||
      model.id === successorId,
  );
}

/**
 * The model a MANUAL selection names: the pick, or its catalog successor when
 * that one is servable (resolveChatModelForUser). Never another model: a
 * pick that cannot run here is refused downstream by name, not replaced by
 * the selection's filter match (Max 2026-12-18: never substitute). Null for
 * FILTER selections and ids that are not chat models.
 */
export function pickedChatModelId(
  selection: ChatModelSelection | null | undefined,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): ChatModelId | null {
  if (selection?.selectionType !== ModelSelectionType.MANUAL) {
    return null;
  }
  const picked = z.enum(ChatModelId).safeParse(selection.manualModelId);
  return picked.success
    ? resolveChatModelForUser(picked.data, user, availability)
    : null;
}

/** Get best chat model from a selection. */
export function getBestChatModel(
  selection: ChatModelSelection,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): ChatModelOption | null {
  return filterChatModels(selection, user, availability)[0] ?? null;
}
