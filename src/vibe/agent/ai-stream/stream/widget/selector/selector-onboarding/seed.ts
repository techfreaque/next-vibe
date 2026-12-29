"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  isBrowserNetworkLossMessage,
  parseError,
} from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { UserPermissionRoleValue } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { addWindowListener, getReferrer } from "next-vibe/ui/lib/dom";
import { getCurrentOrigin } from "next-vibe/ui/lib/location";
import { isOnline } from "next-vibe/ui/lib/media";
import { executeQuery } from "next-vibe/unified-ui/hooks/query-executor";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";

import type { AgentEnvAvailability } from "../../../../../availability/env-availability";
import chatSettingsDefinition from "../../../../../chat/settings/definition";
import { ChatSettingsRepositoryClient } from "../../../../../chat/settings/repository-client";
import { formatSkillId, parseSkillId } from "../../../../../chat/slugify";
import skillSingleDefinition from "../../../../../skills/[id]/definition";
import {
  COMPANION_SKILLS,
  DEFAULT_SKILLS,
  type SkillVariant,
} from "../../../../../skills/config";
import type { SkillVariantData } from "../../../../../skills/db";
import favoriteCreateBatchDefinitions, {
  type FavoritesCreateBatchRequestOutput,
} from "../../../../../skills/favorites/create-batch/definition";
import favoritesDefinition, {
  type FavoriteCard,
} from "../../../../../skills/favorites/definition";
import { type ChatModelId, getBestChatModel } from "../../../../models";

/** Built-in variant config or a fetched (community) variant - both seed the same way. */
type SeedVariant = SkillVariant | SkillVariantData;

export interface SeedDeps {
  selectFavorite?: (
    favorite: SeededFavorite & { modelId: ChatModelId | null },
  ) => Promise<boolean>;
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  /** Nobody clicked: a skill link adds its skill on its own. */
  automatic?: boolean;
}

export interface SeededFavorite {
  /** Favorite id (slug) as the create endpoint returned it */
  id: string;
  /** Merged "skill__variant" id */
  skillId: string;
}

export const COMPANION_IDS: ReadonlySet<string> = new Set(
  COMPANION_SKILLS.map((c) => c.id),
);

/** The companion everyone gets when they skip or pick nothing. */
export const DEFAULT_COMPANION_ID = COMPANION_SKILLS[0]?.id ?? "thea";

export function isCompanionSkillId(skillId: string): boolean {
  return COMPANION_IDS.has(parseSkillId(skillId).skillId);
}

export function defaultVariantOf<T extends SeedVariant>(
  variants: readonly T[],
): T | null {
  return variants.find((v) => v.isDefault) ?? variants[0] ?? null;
}

/** Pause before the one retry of a favorite create that never got an answer. */
const FAVORITE_RETRY_DELAY_MS = 1500;

function wait(ms: number): Promise<void> {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

/**
 * Wait until the browser reports connectivity again (or returns false if the
 * page unloads while still offline). Prevents onboarding from firing a burst
 * of doomed POST/GET requests across every variant when the user finishes
 * onboarding offline (prod H--Lb9H34NFqWjdB / 5UCfx2NZgF6s3O6W).
 */
function waitUntilOnlineOrUnload(): Promise<boolean> {
  if (isOnline()) {
    return Promise.resolve(true);
  }
  if (typeof window === "undefined") {
    return Promise.resolve(false);
  }
  return new Promise<boolean>((resolve) => {
    let settled = false;
    let stopOnline: (() => void) | null = null;
    let stopPageHide: (() => void) | null = null;
    const done = (online: boolean): void => {
      if (settled) {
        return;
      }
      settled = true;
      stopOnline?.();
      stopPageHide?.();
      resolve(online);
    };
    stopOnline = addWindowListener("online", () => {
      if (isOnline()) {
        done(true);
      }
    });
    stopPageHide = addWindowListener("pagehide", (event) => {
      if (!("persisted" in event) || !event.persisted) {
        done(false);
      }
    });
  });
}

/**
 * Worth one more try: the request never got an answer ("Failed to fetch",
 * "Load failed") or the server/proxy failed with a 5xx. Validation and
 * permission refusals fail the same way again.
 */
function isRetryableFavoriteFailure(failure: {
  message: string;
  errorType: { errorKey: string; errorCode: number };
  cause?: { message: string };
}): boolean {
  return (
    isBrowserNetworkLossMessage(failure.message) ||
    // callApi shows apiUtils.errors.connectionLost and keeps the browser's
    // own message ("Failed to fetch") as the cause.
    (failure.cause !== undefined &&
      isBrowserNetworkLossMessage(failure.cause.message)) ||
    failure.errorType.errorKey === "errorTypes.http_error" ||
    failure.errorType.errorCode >= 500
  );
}

/** The favorites already stored, to find what a lost batch did store. */
async function findStoredFavorites(
  deps: SeedDeps,
): Promise<SeededFavorite[] | null> {
  const response = await apiClient.fetch(
    favoritesDefinition.GET,
    deps.logger,
    deps.user,
    {},
    undefined,
    deps.locale,
  );
  if (!response.success) {
    return null;
  }
  return response.data.favorites.map((f) => ({
    id: f.id,
    skillId: f.skillId,
  }));
}

/** One favorite the seeder adds: a skill with one of its variants. */
interface SeedEntry {
  skillId: string;
  icon: IconKey | null;
  variant: SeedVariant | null;
}

function seedRequest(
  entry: SeedEntry,
): FavoritesCreateBatchRequestOutput["favorites"][number] {
  const { variant } = entry;
  return {
    skillId: formatSkillId(entry.skillId, variant?.id),
    icon: entry.icon ?? undefined,
    modelSelection: variant?.modelSelection,
    imageVisionModelSelection: variant?.imageVisionModelSelection ?? undefined,
    videoVisionModelSelection: variant?.videoVisionModelSelection ?? undefined,
    audioVisionModelSelection: variant?.audioVisionModelSelection ?? undefined,
  };
}

/**
 * Add every entry in ONE batch request (prod 12-19: one POST per variant
 * meant ~40 sequential writes per signup on a phone, any of which could be
 * lost). The request carries one idempotency key, so callApi's own resend of
 * a lost batch replays the first answer instead of adding the favorites
 * again. If the batch still never got an answer, the stored list is read and
 * only the favorites that did not land are sent once more. A failed favorite
 * never aborts the rest: it is logged with context and skipped.
 */
async function addFavoritesBatch(
  entries: readonly SeedEntry[],
  deps: SeedDeps,
): Promise<SeededFavorite[]> {
  const { user, logger, locale } = deps;
  if (entries.length === 0) {
    return [];
  }
  if (!isOnline() && !(await waitUntilOnlineOrUnload())) {
    return [];
  }
  const requests = entries.map(seedRequest);
  const send = (
    favorites: typeof requests,
  ): ReturnType<
    typeof apiClient.mutate<typeof favoriteCreateBatchDefinitions.POST>
  > =>
    apiClient.mutate(
      favoriteCreateBatchDefinitions.POST,
      logger,
      user,
      { favorites },
      undefined,
      locale,
    );
  let attempts = 1;
  try {
    let result = await send(requests);
    const firstFailure = result.success ? null : result;
    let alreadyStored: SeededFavorite[] = [];
    if (firstFailure && isRetryableFavoriteFailure(firstFailure)) {
      if (!isOnline()) {
        if (!(await waitUntilOnlineOrUnload())) {
          return [];
        }
      } else {
        await wait(FAVORITE_RETRY_DELAY_MS);
        if (!isOnline() && !(await waitUntilOnlineOrUnload())) {
          return [];
        }
      }
      const stored = await findStoredFavorites(deps);
      const storedIds = new Set(stored?.map((f) => f.skillId) ?? []);
      alreadyStored = (stored ?? []).filter((f) =>
        requests.some((r) => r.skillId === f.skillId),
      );
      const missing = requests.filter((r) => !storedIds.has(r.skillId));
      if (stored && missing.length === 0) {
        logger.info(
          "Onboarding: favorites were stored despite a lost response",
          {
            component: "SelectorOnboarding",
            operation: "addFavoritesBatch",
            count: requests.length,
            firstReason: firstFailure.message,
          },
        );
        return alreadyStored;
      }
      attempts = 2;
      result = await send(stored ? missing : requests);
      if (result.success) {
        logger.info("Onboarding: favorites added on retry", {
          component: "SelectorOnboarding",
          operation: "addFavoritesBatch",
          count: requests.length,
          alreadyStored: alreadyStored.length,
          firstReason: firstFailure.message,
          firstErrorType: firstFailure.errorType.errorKey,
        });
      }
    }
    if (!result.success) {
      logger.error("Onboarding: failed to add favorites", {
        component: "SelectorOnboarding",
        operation: "addFavoritesBatch",
        skillIds: requests.map((r) => r.skillId).join(","),
        errorType: result.errorType.errorKey,
        errorCode: result.errorType.errorCode,
        reason: result.message,
        attempts,
        retried: attempts > 1,
        online: isOnline(),
      });
      return alreadyStored;
    }
    if (result.data.failed.length > 0) {
      logger.error("Onboarding: some favorites were not added", {
        component: "SelectorOnboarding",
        operation: "addFavoritesBatch",
        failed: result.data.failed.join(","),
        created: result.data.created.length,
        attempts,
      });
    }
    return [...alreadyStored, ...result.data.created];
  } catch (error) {
    logger.error("Onboarding: adding favorites threw", parseError(error), {
      component: "SelectorOnboarding",
      operation: "addFavoritesBatch",
      count: requests.length,
      attempts,
      online: isOnline(),
    });
    return [];
  }
}

/**
 * Create one favorite per given variant, in one batch. A null variant
 * creates a base-skill favorite, inheriting its selections.
 */
export async function addSkillFavorites({
  skillId,
  icon,
  variants,
  deps,
}: {
  skillId: string;
  icon: IconKey | null;
  variants: readonly (SeedVariant | null)[];
  deps: SeedDeps;
}): Promise<SeededFavorite[]> {
  return addFavoritesBatch(
    variants.map((variant) => ({ skillId, icon, variant })),
    deps,
  );
}

/** Every variant of a built-in companion, so all of its modes are one tap away. */
export async function seedCompanion(
  companionId: string,
  deps: SeedDeps,
): Promise<SeededFavorite | null> {
  const companion = COMPANION_SKILLS.find((c) => c.id === companionId);
  if (!companion) {
    return null;
  }
  const created = await addSkillFavorites({
    skillId: companion.id,
    icon: companion.icon,
    variants: companion.variants,
    deps,
  });
  const defaultVariant = defaultVariantOf(companion.variants);
  const defaultComposite = defaultVariant
    ? formatSkillId(companion.id, defaultVariant.id)
    : null;
  return (
    created.find((c) => c.skillId === defaultComposite) ?? created[0] ?? null
  );
}

/**
 * Every variant of each built-in specialist (the "Add specialists" chips),
 * skipping skills the user's roles cannot use and ids already seeded.
 */
export async function seedSpecialists(
  skillIds: readonly string[],
  deps: SeedDeps,
): Promise<SeededFavorite[]> {
  const userRoles: readonly (typeof UserPermissionRoleValue)[] =
    deps.user.roles;
  const seen = new Set<string>();
  const entries: SeedEntry[] = [];
  for (const skillId of skillIds) {
    if (seen.has(skillId)) {
      continue;
    }
    seen.add(skillId);
    const skill = DEFAULT_SKILLS.find((s) => s.id === skillId);
    if (!skill) {
      continue;
    }
    if (
      skill.userRole &&
      skill.userRole.length > 0 &&
      !skill.userRole.some((r) => userRoles.includes(r))
    ) {
      continue;
    }
    for (const variant of skill.variants) {
      entries.push({ skillId: skill.id, icon: skill.icon, variant });
    }
  }
  // Every specialist's variants in one request.
  return addFavoritesBatch(entries, deps);
}

/** Pull the real list so every new card shows with its resolved model. */
export async function refreshFavorites(logger: EndpointLogger): Promise<void> {
  await apiClient.refetchEndpoint(favoritesDefinition.GET, logger);
}

/**
 * Same write the chat input selector does; the model follows the favorite.
 * Then re-read the settings: the optimistic update is skipped while the
 * settings query has no data yet, and a settings read that started before
 * the save (chat just mounted after a skill page) would land afterwards and
 * put the previous companion back. A fresh read after the save wins.
 */
export async function activateFavorite(
  favorite: SeededFavorite,
  deps: SeedDeps,
  modelId: ChatModelId | null = null,
): Promise<boolean> {
  if (deps.selectFavorite) {
    return await deps.selectFavorite({ ...favorite, modelId });
  }
  await ChatSettingsRepositoryClient.selectFavorite({
    favoriteId: favorite.id,
    modelId,
    skillId: favorite.skillId,
    logger: deps.logger,
    locale: deps.locale,
    user: deps.user,
    automatic: deps.automatic,
  });
  await apiClient.refetchEndpoint(chatSettingsDefinition.GET, deps.logger);
  return true;
}

/** Skill ids in links are slugs, UUIDs or `<skill>__<variant>`. */
const ARRIVAL_SKILL_PATTERN = /^[\w-]{1,128}$/;

/** The favorite fields the arrival logic reads. */
type FavoriteRef = Pick<FavoriteCard, "id" | "skillId" | "modelId">;

/** A `?skill=` value worth acting on, or null. */
export function parseArrivalSkillParam(raw: string | null): string | null {
  return raw !== null && ARRIVAL_SKILL_PATTERN.test(raw) ? raw : null;
}

/** The skill a visitor arrived with and the variant to add, if it has one. */
export interface ArrivalSkill {
  /** The raw `?skill=` value */
  param: string;
  /** Plain skill id (slug or UUID) as linked */
  baseId: string;
  /** Canonical internal id of a custom skill (favorites may store it) */
  internalId: string | null;
  name: string;
  icon: IconKey | null;
  variant: SeedVariant | null;
  isCompanion: boolean;
}

/** Look the arrival skill up (built-in or community). Null when unusable, logged. */
export async function resolveArrivalSkill(
  param: string,
  deps: SeedDeps,
): Promise<ArrivalSkill | null> {
  const { logger, user, locale } = deps;
  const { skillId: baseId, variantId } = parseSkillId(param);
  try {
    const response = await executeQuery({
      endpoint: skillSingleDefinition.GET,
      logger,
      user,
      locale,
      requestData: undefined,
      pathParams: { id: baseId },
    });
    if (!response.success) {
      const referrerUrl = getReferrer();
      const referrer = referrerUrl ? new URL(referrerUrl) : null;
      const source = !referrer
        ? "unavailable"
        : referrer.origin !== getCurrentOrigin()
          ? "external"
          : /(?:^|\/)skill\//.test(referrer.pathname)
            ? "skill-page"
            : "same-origin";
      logger.warn("Onboarding: arrival skill lookup failed", {
        skillId: param,
        hasVariant: variantId !== null,
        errorKey: response.errorType.errorKey,
        // A proxy may return an HTML 504, with no application status.
        errorCode:
          response.errorType.errorKey === "errorTypes.http_error"
            ? null
            : response.errorType.errorCode,
        source,
      });
      return null;
    }
    const skill = response.data;
    const variant =
      (variantId
        ? skill.variants.find((v) => v.id === variantId)
        : undefined) ?? defaultVariantOf(skill.variants);
    if (!variant && variantId !== null) {
      logger.warn("Onboarding: arrival skill has no variant", {
        skillId: param,
      });
      return null;
    }
    return {
      param,
      baseId,
      internalId: skill.internalId,
      name: skill.name ?? baseId,
      icon: skill.icon,
      variant,
      isCompanion: isCompanionSkillId(baseId),
    };
  } catch (error) {
    logger.error("Onboarding: arrival skill lookup threw", parseError(error), {
      component: "SelectorOnboarding",
      skillId: param,
    });
    return null;
  }
}

/** Favorite row of the arrival skill if the user already holds it. */
export function findArrivalFavorite(
  arrival: ArrivalSkill,
  favorites: readonly FavoriteRef[],
): FavoriteRef | null {
  const composite = formatSkillId(arrival.baseId, arrival.variant?.id);
  const internalComposite =
    arrival.internalId !== null
      ? formatSkillId(arrival.internalId, arrival.variant?.id)
      : null;
  return (
    favorites.find(
      (f) => f.skillId === composite || f.skillId === internalComposite,
    ) ?? null
  );
}

/**
 * Add the arrival skill (unless held) and make it the active one with its own
 * model. A set without a companion gets the default companion from the create
 * path (server for accounts, local repository for guests).
 */
export async function addAndActivateArrival(
  arrival: ArrivalSkill,
  favorites: readonly FavoriteRef[],
  deps: SeedDeps,
  availability: AgentEnvAvailability,
): Promise<SeededFavorite | null> {
  const existing = findArrivalFavorite(arrival, favorites);
  const favorite = existing
    ? { id: existing.id, skillId: existing.skillId }
    : ((
        await addSkillFavorites({
          skillId: arrival.baseId,
          icon: arrival.icon,
          variants: [arrival.variant],
          deps,
        })
      )[0] ?? null);
  if (!favorite) {
    return null;
  }
  const modelId =
    existing?.modelId ??
    (arrival.variant
      ? (getBestChatModel(
          arrival.variant.modelSelection,
          deps.user,
          availability,
        )?.id ?? null)
      : null);
  return (await activateFavorite(favorite, deps, modelId)) ? favorite : null;
}
