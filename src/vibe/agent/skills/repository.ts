/**
 * Skills Repository
 * Database operations for custom skills
 */

import "server-only";

import { readFile } from "node:fs/promises";

import { and, count, eq, inArray, ne, or, sql } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type {
  ChannelDecision,
  RemoteEventHandlerProps,
} from "next-vibe/core/route/handler-realtime";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import {
  searchField,
  searchItems,
} from "next-vibe/core/utils/in-memory-search";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db, trackPendingDbWork } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { matchVerifiedCrawlerRule } from "next-vibe/identity/middleware/lead-id/verified-crawler";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { sendsFetchMetadata } from "next-vibe/logger/http-refusal";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  PAGE_BUILD_HEADER_NAME,
  readPageBuildId,
} from "next-vibe/logger/page-build-header";
import { userAgentFamily } from "next-vibe/logger/request-diagnostics";
import { reportRefusal } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { isAgentPlatform } from "next-vibe/platforms/platforms";
import { createEndpointEmitter } from "next-vibe/realtime/core/emitter";
import { readEdgeRequestId } from "next-vibe/realtime/core/proxy-timing";
import type { EmitChannelDecision } from "next-vibe/realtime/core/structured-events";
import { headers } from "next-vibe/ui/lib/headers";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";
import type { z } from "zod";

import { REQUEST_ID_HEADER_NAME } from "@/env/constants";
import { leadMagnetConfigs } from "@/lead-magnet/db";
import { referralCodes } from "@/referral/db";
import { notifyIndexNowPaths } from "@/seo/indexnow/notify";

import { DEFAULT_CHAT_MODEL_SELECTION } from "../ai-stream/constants";
import {
  chatModelOptionsIndex,
  type ChatModelSelection,
} from "../ai-stream/models";
import type { AgentEnvAvailability } from "../availability/env-availability";
import { getEnvAvailability } from "../availability/env-availability";
import {
  ensureUniqueSlug,
  formatSkillId,
  generateSlug,
  isRemovedSkillId,
  isUuid,
  legacyVariantFileSlugCandidates,
  matchLegacyVariantFileId,
  parseSkillId,
  resolveIdAlias,
} from "../chat/slugify";
import { syncSkillRows } from "../cortex/embeddings/sync-listed";
import { cortexActor } from "../cortex/store/store";
import { DEFAULT_IMAGE_GEN_MODEL_SELECTION } from "../media/image-generation/constants";
import type { ImageGenModelSelection } from "../media/image-generation/models";
import { DEFAULT_STT_MODEL_SELECTION } from "../media/speech-to-text/constants";
import type { SttModelSelection } from "../media/speech-to-text/models";
import { DEFAULT_TTS_MODEL_SELECTION } from "../media/text-to-speech/constants";
import type { VoiceModelSelection } from "../media/text-to-speech/models";
import type {
  SkillDeleteResponseOutput,
  SkillGetResponseOutput,
  SkillUpdateRequestOutput,
  SkillUpdateResponseOutput,
} from "./[id]/definition";
import skillIdDefinitions from "./[id]/definition";
import {
  hasGuardrails,
  refuseLoosenedGuardrails,
} from "./[id]/guardrail-changes";
import { scopedTranslation as skillDetailTranslation } from "./[id]/i18n";
import { DEFAULT_SKILLS, type Skill, type SkillVariant } from "./config";
import {
  LEGACY_NO_SKILL_SLUG,
  NO_SKILL_ID,
  TEST_SKILL_NAME_PREFIX,
} from "./constants";
import createSkillDefinitions, {
  type SkillCreateRequestOutput,
  type SkillCreateResponseOutput,
} from "./create/definition";
import {
  customSkills,
  isTestSkill,
  nonTestSkillCondition,
  publicCustomSkillCondition,
  publishedCommunitySkillCondition,
  type SkillVariantData,
  skillVariantResponseSchema,
  skillVotes,
} from "./db";
import { buildDefaultSkillFacts } from "./default-skills/_shared/default-skill-response";
import type {
  SkillListItem,
  SkillListRequestOutput,
  SkillListResponseOutput,
  SkillListSections,
} from "./definition";
import {
  CATEGORY_CONFIG,
  ModelSelectionType,
  type SkillCategoryValue,
  SkillOwnershipType,
  type SkillOwnershipTypeValue,
  SkillSourceFilter,
  SkillStatus,
  type SkillTrustLevelValue,
} from "./enum";
import { chatFavorites } from "./favorites/db";
import { publishFavoritesListChange } from "./favorites/list-invalidation";
import type { SkillsT } from "./i18n";
import { scopedTranslation } from "./i18n";
import { publishSkillListChange } from "./list/list-invalidation";
import { skillsListForPageBuild } from "./list/list-response-compat";
import { getBuiltInSkillPrompts } from "./prompts";
import { SkillsRepositoryClient } from "./repository-client";
import { getStoredSkillMediaDefaults } from "./resolve/media-defaults";
import { storedTools } from "./resolve/stored-tools";
import { pickSkillVariant } from "./variants/pick-variant";
import { getSkillVariantLabel } from "./variants/variant-label";

function hasDuplicateSkillVariantIds(
  variants: readonly SkillVariantData[] | undefined,
): boolean {
  return (
    variants !== undefined &&
    new Set(variants.map(({ id }) => id)).size !== variants.length
  );
}

/**
 * Skills Repository - Static class pattern
 * All methods return ResponseType for consistent error handling
 */
export class SkillsRepository {
  private static getSkillReferenceIds(
    skillId: string,
    skillSlug: string | null,
  ): string[] {
    if (!skillSlug || skillSlug === skillId) {
      return [skillId];
    }
    return [skillSlug, skillId];
  }

  /**
   * Resolve a skill identifier (UUID or slug) to a DB where condition.
   * Returns null if the identifier doesn't match any known format.
   */
  static resolveSkillIdCondition(skillId: string): ReturnType<typeof eq> {
    if (isUuid(skillId)) {
      return eq(customSkills.id, skillId);
    }
    // Resolve legacy alias before slug lookup
    return eq(customSkills.slug, resolveIdAlias(skillId));
  }

  /** Unknown counts as yes, so a failed read never hides a lost skill. */
  private static async keepsSkillAsFavorite(
    userId: string,
    skillReferences: string[],
  ): Promise<boolean> {
    const rows = await db
      .select({ id: chatFavorites.id })
      .from(chatFavorites)
      .where(
        and(
          eq(chatFavorites.userId, userId),
          inArray(chatFavorites.skillId, skillReferences),
        ),
      )
      .limit(1)
      .catch(() => null);
    return rows === null || rows.length > 0;
  }

  /**
   * Resolve a legacy cortex skill file name ("<slug>-<variantId>", the cortex
   * /skills naming before merged ids) to the merged id "<slug>__<variantId>"
   * of a custom skill this user can see. Null when no visible skill has that
   * slug AND variant, so unrelated misses stay 404s.
   */
  static async resolveLegacyVariantFileId(
    skillId: string,
    user: JwtPayloadType,
  ): Promise<string | null> {
    const slugs = legacyVariantFileSlugCandidates(skillId);
    if (slugs.length === 0) {
      return null;
    }
    const userId = user.isPublic ? null : user.id;
    const rows = await db
      .select({ slug: customSkills.slug, variants: customSkills.variants })
      .from(customSkills)
      .where(
        and(
          inArray(customSkills.slug, slugs),
          userId
            ? or(eq(customSkills.userId, userId), publicCustomSkillCondition)
            : publicCustomSkillCondition,
        ),
      )
      .limit(50);
    const match = matchLegacyVariantFileId(
      skillId,
      rows.map((row) => ({
        slug: row.slug,
        variantIds: (row.variants ?? []).map((v) => v.id),
      })),
    );
    return match ? formatSkillId(match.skillId, match.variantId) : null;
  }

  /**
   * Resolve the WS channel for a skill `[id]` subscription. Single source of
   * truth for skill visibility, shared by the read path and the route's
   * `resolveChannel` so subscribe-auth and read-auth can never drift:
   *   owner          → "user"     (events ride the owner's own user channel)
   *   PUBLIC / SYSTEM → "resource" (shared channel; anyone viewing the skill)
   *   otherwise      → "deny"
   * Resolves SYSTEM skills without a DB hit.
   */
  static async resolveSubscriptionChannel(ctx: {
    user: JwtPayloadType;
    urlPathParams: { readonly id?: string };
  }): Promise<ChannelDecision> {
    const raw = ctx.urlPathParams.id;
    if (!raw) {
      return { kind: "deny" };
    }
    const { skillId } = parseSkillId(raw);

    // SYSTEM / built-in skills are public to everyone — a shared resource channel.
    if (DEFAULT_SKILLS.some((s) => s.id === skillId)) {
      return { kind: "resource" };
    }

    const userId = ctx.user.isPublic ? null : ctx.user.id;
    const [skill] = await db
      .select({ userId: customSkills.userId })
      .from(customSkills)
      .where(
        and(
          SkillsRepository.resolveSkillIdCondition(skillId),
          userId === null
            ? publicCustomSkillCondition
            : or(eq(customSkills.userId, userId), publicCustomSkillCondition),
        ),
      )
      .limit(1);
    if (!skill) {
      // Same legacy cortex file-name resolution as the read path.
      const legacyId = await SkillsRepository.resolveLegacyVariantFileId(
        skillId,
        ctx.user,
      );
      return legacyId
        ? await SkillsRepository.resolveSubscriptionChannel({
            user: ctx.user,
            urlPathParams: { id: legacyId },
          })
        : { kind: "deny" };
    }

    return { kind: skill.userId === userId ? "user" : "resource" };
  }

  /**
   * The emit-side channel for a skill event. The emitting user owns the skill
   * (they just mutated it), so a PUBLIC skill's events ride the shared resource
   * channel (every viewer gets them) and any other skill rides the owner's own
   * user channel. Mirrors resolveSubscriptionChannel's owner/public split so the
   * emitter delivers on exactly the channel subscribers were admitted to.
   */
  static emitChannelForOwnership(
    ownershipType: string | undefined,
  ): EmitChannelDecision {
    return {
      kind: ownershipType === SkillOwnershipType.PUBLIC ? "resource" : "user",
    };
  }

  /**
   * Resolve the emit-side channel for a skill by id — for re-emit sites (the
   * peer-relay onRemoteEvent handlers) that have only the id. SYSTEM/built-in
   * skills are public → resource; a missing custom skill defaults to the owner's
   * own channel (safe: never a shared channel for an unknown resource).
   */
  static async emitChannelBySkillId(
    rawSkillId: string,
  ): Promise<EmitChannelDecision> {
    const { skillId } = parseSkillId(rawSkillId);
    if (DEFAULT_SKILLS.some((s) => s.id === skillId)) {
      return { kind: "resource" };
    }
    const [skill] = await db
      .select({ ownershipType: customSkills.ownershipType })
      .from(customSkills)
      .where(eq(customSkills.slug, skillId))
      .limit(1);
    return skill
      ? SkillsRepository.emitChannelForOwnership(skill.ownershipType)
      : { kind: "user" };
  }

  /**
   * Resolve a skill identifier (UUID or slug) to its canonical slug form.
   * Default skill IDs are already friendly strings - returned as-is.
   * Custom skill UUIDs are looked up and resolved to the slug.
   * If the skill has no slug or isn't found, returns the original identifier.
   */
  static async resolveCanonicalSkillId(skillId: string): Promise<string> {
    // Resolve legacy aliases (camelCase → slug) first
    const resolved = resolveIdAlias(skillId);
    // Default skills already have friendly IDs
    if (DEFAULT_SKILLS.some((s) => s.id === resolved)) {
      return resolved;
    }
    // If it's not a UUID, it's already a slug
    if (!isUuid(resolved)) {
      return resolved;
    }
    // UUID → look up the slug
    const [row] = await db
      .select({ slug: customSkills.slug })
      .from(customSkills)
      .where(eq(customSkills.id, resolved))
      .limit(1);
    return row?.slug || resolved;
  }

  /**
   * Generate a unique slug for a new skill.
   */
  private static async generateUniqueSkillSlug(name: string): Promise<string> {
    const base = generateSlug(name) || "skill";
    // Check existing slugs in DB
    const existing = await db
      .select({ slug: customSkills.slug })
      .from(customSkills)
      .where(sql`${customSkills.slug} LIKE ${`${base}%`}`);
    const existingSlugs = existing.map((r) => r.slug);
    // Also check default skill IDs to avoid collisions
    const defaultIds = DEFAULT_SKILLS.map((s) => s.id);
    return ensureUniqueSlug(base, [
      ...existingSlugs,
      ...defaultIds,
      NO_SKILL_ID,
    ]);
  }

  private static isSelectionEqual<T>(a: T, b: T): boolean {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  private static normalizeTtsSelection(
    sel: VoiceModelSelection | null,
  ): VoiceModelSelection | null {
    if (!sel) {
      return null;
    }
    if (this.isSelectionEqual(sel, DEFAULT_TTS_MODEL_SELECTION)) {
      return null;
    }
    return sel;
  }

  private static normalizeSttSelection(
    sel: SttModelSelection | null,
  ): SttModelSelection | null {
    if (!sel) {
      return null;
    }
    if (this.isSelectionEqual(sel, DEFAULT_STT_MODEL_SELECTION)) {
      return null;
    }
    return sel;
  }

  private static normalizeImageGenSelection(
    sel: ImageGenModelSelection | null,
  ): ImageGenModelSelection | null {
    if (!sel) {
      return null;
    }
    if (this.isSelectionEqual(sel, DEFAULT_IMAGE_GEN_MODEL_SELECTION)) {
      return null;
    }
    return sel;
  }

  /**
   * Safely parse JSONB model selection data from the DB.
   * Returns null if the data doesn't match the expected schema (e.g. stale/migrated data).
   */
  private static safeParseSelection<T>(
    schema: z.ZodType<T>,
    data:
      | Record<string, string | number | boolean | null>
      | T
      | null
      | undefined,
  ): T | null {
    if (!data) {
      return null;
    }
    const result = schema.safeParse(data);
    return result.success ? result.data : null;
  }

  private static safeParseVariants(
    variants: SkillVariantData[] | null | undefined,
  ): SkillVariantData[] {
    if (!variants || variants.length === 0) {
      return [];
    }
    return variants
      .map((v) => skillVariantResponseSchema.safeParse(v))
      .filter((r): r is z.ZodSafeParseSuccess<SkillVariantData> => r.success)
      .map((r) => r.data);
  }

  /**
   * Filter default skills based on user roles and current instance.
   * - userRole: only show skills the user's role can access (defaults to [CUSTOMER, ADMIN])
   */
  private static filterDefaultSkills(user: JwtPayloadType): Skill[] {
    const userRoles = user.roles;

    return DEFAULT_SKILLS.filter((char) => {
      // Check user role access
      const allowedRoles = char.userRole ?? [
        UserPermissionRole.PUBLIC,
        UserPermissionRole.CUSTOMER,
        UserPermissionRole.ADMIN,
      ];
      const hasRole = userRoles.some((role) =>
        allowedRoles.some((r) => r === role),
      );
      if (!hasRole) {
        return false;
      }

      // If no instance filter, show on all instances
      // If no instanceId in DB, show all skills (dev/disconnected mode)
      return true;
    });
  }

  /**
   * Get all skills for a user (default + custom)
   * Handles both authenticated and public users
   * Returns skills grouped by category into sections
   * Visibility rules:
   * - User's own skills (any ownershipType)
   * - PUBLIC skills from other users
   * - SYSTEM/built-in skills (via DEFAULT_SKILLS)
   */
  static async getSkills(
    data: SkillListRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    platform: Platform,
  ): Promise<ResponseType<SkillListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const isCompact = platform ? isAgentPlatform(platform) : false;
    const COMPACT_PAGE_SIZE = 10;
    const effectivePageSize =
      data.pageSize ?? (isCompact ? COMPACT_PAGE_SIZE : undefined);
    const currentPage = data.page ?? 1;
    const skillsAvailability = await getEnvAvailability();

    try {
      const isAdmin =
        !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
      const userId = data.targetUserId && isAdmin ? data.targetUserId : user.id;
      const query = data?.query?.trim().toLowerCase();
      const rawCharId = data?.skillId?.trim();
      // Support merged "skillSlug__variantId" format in the filter param
      const { skillId: requestedCharId, variantId: requestedVariantId } =
        rawCharId
          ? parseSkillId(rawCharId)
          : { skillId: undefined, variantId: null };
      const source = data?.sourceFilter;

      // For authenticated users, return default + user's own + public from others
      if (userId) {
        logger.debug("Getting all skills for user", { userId });

        // Fetch custom skills from DB (skip when filtering to built-in only)
        const needCustom = source !== SkillSourceFilter.BUILT_IN;
        const customSkillsCards: SkillListItem[] = [];

        if (needCustom) {
          // Build DB where clause based on source filter
          const dbCondition =
            source === SkillSourceFilter.MY
              ? eq(customSkills.userId, userId)
              : source === SkillSourceFilter.COMMUNITY
                ? and(
                    publishedCommunitySkillCondition,
                    ne(customSkills.userId, userId),
                  )
                : or(
                    eq(customSkills.userId, userId),
                    publishedCommunitySkillCondition,
                  );

          const customSkillsList = await db
            .select({
              id: customSkills.id,
              slug: customSkills.slug,
              name: customSkills.name,
              description: customSkills.description,
              icon: customSkills.icon,
              systemPrompt: customSkills.systemPrompt,
              category: customSkills.category,
              tagline: customSkills.tagline,
              ownershipType: customSkills.ownershipType,
              variants: customSkills.variants,
              voteCount: customSkills.voteCount,
              trustLevel: customSkills.trustLevel,
            })
            .from(customSkills)
            .where(dbCondition);

          // Map custom skills to card display fields (expand variants for multi-variant skills)
          for (const char of customSkillsList) {
            // Use slug as the external ID (fall back to UUID for old data without slug)
            const externalId = char.slug || char.id;
            const variants = char.variants;
            if (variants && variants.length > 1) {
              customSkillsCards.push(
                ...SkillsRepository.expandSkillVariants(
                  {
                    icon: char.icon,
                    name: char.name,
                    tagline: char.tagline,
                    description: char.description,
                    category: char.category,
                    ownershipType: char.ownershipType,
                    voteCount: char.voteCount,
                    trustLevel: char.trustLevel,
                    variants: variants.map((variant) => ({
                      id: variant.id,
                      modelSelection: variant.modelSelection,
                      isDefault: variant.isDefault,
                      variantName: variant.displayName ?? variant.id,
                    })),
                  },
                  externalId,
                  t,
                  user,
                  skillsAvailability,
                ),
              );
            } else {
              customSkillsCards.push(
                SkillsRepository.mapSkillToListItem(
                  externalId,
                  {
                    icon: char.icon,
                    name: char.name,
                    tagline: char.tagline,
                    description: char.description,
                    category: char.category,
                    modelSelection:
                      (
                        char.variants?.find((v) => v.isDefault) ??
                        char.variants?.[0]
                      )?.modelSelection ?? null,
                    ownershipType: char.ownershipType,
                    voteCount: char.voteCount,
                    trustLevel: char.trustLevel,
                  },
                  t,
                  user,
                  skillsAvailability,
                ),
              );
            }
          }
        }

        // Map default skills (skip when filtering to custom-only sources)
        const needDefaults =
          source === SkillSourceFilter.BUILT_IN ||
          source === SkillSourceFilter.ALL ||
          !source;
        const defaultSkillsCards: SkillListItem[] = [];

        if (needDefaults) {
          const filteredDefaults = SkillsRepository.filterDefaultSkills(user);
          for (const char of filteredDefaults) {
            defaultSkillsCards.push(
              ...SkillsRepository.expandSkillVariants(
                {
                  icon: char.icon,
                  name: t(char.name),
                  tagline: t(char.tagline),
                  description: t(char.description),
                  category: char.category,
                  ownershipType: SkillOwnershipType.SYSTEM,
                  voteCount: null,
                  trustLevel: null,
                  variants: char.variants.map((variant) => ({
                    ...variant,
                    variantName: getSkillVariantLabel(variant, t),
                  })),
                },
                char.id,
                t,
                user,
                skillsAvailability,
              ),
            );
          }
        }

        // Combine all skills
        let allSkills = [...defaultSkillsCards, ...customSkillsCards];

        // Apply search filter if query is provided
        if (query) {
          allSkills = searchItems(allSkills, {
            query,
            fields: [
              searchField((s) => s.name, 1.0),
              searchField((s) => s.tagline, 0.5),
              searchField((s) => s.description ?? "", 0.3),
              searchField((s) => s.category, 0.2),
              searchField((s) => parseSkillId(s.skillId).skillId, 0.1),
            ],
          });
        }

        // Apply skill ID filter if requested (supports merged "skillSlug__variantId")
        if (requestedCharId) {
          allSkills = allSkills.filter(
            (char) =>
              parseSkillId(char.skillId).skillId === requestedCharId &&
              (!requestedVariantId ||
                parseSkillId(char.skillId).variantId === requestedVariantId),
          );
        }

        // Group skills by category into sections
        const sections = this.groupSkillsIntoSections(allSkills, t);

        return success(
          this.buildResponse(
            allSkills,
            sections,
            isCompact,
            currentPage,
            effectivePageSize,
            t,
          ),
        );
      }

      // For public/lead users: built-in defaults + community (public) custom skills
      logger.debug("Getting skills for public user");

      // Built-in skills (skip when filtering to community only)
      const defaultSkillsCards: SkillListItem[] = [];
      if (source !== SkillSourceFilter.COMMUNITY) {
        const filteredDefaults = SkillsRepository.filterDefaultSkills(user);
        for (const char of filteredDefaults) {
          defaultSkillsCards.push(
            ...SkillsRepository.expandSkillVariants(
              {
                icon: char.icon,
                name: t(char.name),
                tagline: t(char.tagline),
                description: t(char.description),
                category: char.category,
                ownershipType: SkillOwnershipType.SYSTEM,
                voteCount: null,
                trustLevel: null,
                variants: char.variants.map((variant) => ({
                  ...variant,
                  variantName: getSkillVariantLabel(variant, t),
                })),
              },
              char.id,
              t,
              user,
              skillsAvailability,
            ),
          );
        }
      }

      // Community (public) custom skills (skip when filtering to built-in only)
      const communitySkillsCards: SkillListItem[] = [];
      if (source !== SkillSourceFilter.BUILT_IN) {
        const publicSkills = await db
          .select({
            id: customSkills.id,
            slug: customSkills.slug,
            name: customSkills.name,
            description: customSkills.description,
            icon: customSkills.icon,
            category: customSkills.category,
            tagline: customSkills.tagline,
            ownershipType: customSkills.ownershipType,
            variants: customSkills.variants,
            voteCount: customSkills.voteCount,
            trustLevel: customSkills.trustLevel,
          })
          .from(customSkills)
          .where(publishedCommunitySkillCondition);

        for (const char of publicSkills) {
          const externalId = char.slug || char.id;
          const variants = char.variants;
          if (variants && variants.length > 1) {
            communitySkillsCards.push(
              ...SkillsRepository.expandSkillVariants(
                {
                  icon: char.icon,
                  name: char.name,
                  tagline: char.tagline,
                  description: char.description,
                  category: char.category,
                  ownershipType: char.ownershipType,
                  voteCount: char.voteCount,
                  trustLevel: char.trustLevel,
                  variants: variants.map((variant) => ({
                    id: variant.id,
                    modelSelection: variant.modelSelection,
                    isDefault: variant.isDefault,
                    variantName: variant.displayName ?? variant.id,
                  })),
                },
                externalId,
                t,
                user,
                skillsAvailability,
              ),
            );
          } else {
            communitySkillsCards.push(
              SkillsRepository.mapSkillToListItem(
                externalId,
                {
                  icon: char.icon,
                  name: char.name,
                  tagline: char.tagline,
                  description: char.description,
                  category: char.category,
                  modelSelection:
                    (
                      char.variants?.find((v) => v.isDefault) ??
                      char.variants?.[0]
                    )?.modelSelection ?? null,
                  ownershipType: char.ownershipType,
                  voteCount: char.voteCount,
                  trustLevel: char.trustLevel,
                },
                t,
                user,
                skillsAvailability,
              ),
            );
          }
        }
      }

      let allSkills = [...defaultSkillsCards, ...communitySkillsCards];

      // Apply search filter if query is provided
      if (query) {
        allSkills = searchItems(allSkills, {
          query,
          fields: [
            searchField((s) => s.name, 1.0),
            searchField((s) => s.tagline, 0.5),
            searchField((s) => s.description ?? "", 0.3),
            searchField((s) => s.category, 0.2),
            searchField((s) => parseSkillId(s.skillId).skillId, 0.1),
          ],
        });
      }

      // Apply skill ID filter if requested
      if (requestedCharId) {
        allSkills = allSkills.filter(
          (char) => parseSkillId(char.skillId).skillId === requestedCharId,
        );
      }

      // Group skills by category into sections
      const sections = this.groupSkillsIntoSections(allSkills, t);

      return success(
        this.buildResponse(
          allSkills,
          sections,
          isCompact,
          currentPage,
          effectivePageSize,
          t,
        ),
      );
    } catch (error) {
      logger.error("Failed to get skills", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async getSkillsForRequest(
    data: SkillListRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    platform: Platform,
    requestHeaders: Headers | undefined,
  ): Promise<ResponseType<SkillListResponseOutput>> {
    const result = await this.getSkills(data, user, logger, locale, platform);
    const pageBuild = readPageBuildId(
      requestHeaders?.get(PAGE_BUILD_HEADER_NAME) ?? null,
    );
    if (!result.success || pageBuild === null) {
      return result;
    }

    // The Next production image copies this marker from the same build that
    // gave the browser its deployment ID. Atlas and CLI callers need no marker.
    const deploymentId = await readFile(
      ".vibe-next-deployment-id",
      "utf8",
    ).then(
      (value) => readPageBuildId(value.trim()),
      () => null,
    );
    return {
      ...result,
      data: skillsListForPageBuild(result.data, pageBuild, deploymentId),
    };
  }

  /**
   * Build the response object, adding pagination metadata for compact (AI/MCP) callers.
   * Human callers get sections only (no pagination fields - null).
   */
  private static buildResponse(
    allMatchedSkills: SkillListItem[],
    allSections: SkillListSections,
    isCompact: boolean,
    currentPage: number,
    pageSize: number | undefined,
    t: SkillsT,
  ): SkillListResponseOutput {
    if (!isCompact || !pageSize) {
      return {
        sections: allSections,
        totalCount: null,
        matchedCount: null,
        currentPage: null,
        totalPages: null,
        hint: null,
      };
    }

    const totalCount = allMatchedSkills.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
    const safePage = Math.min(currentPage, totalPages);
    const offset = (safePage - 1) * pageSize;
    const pageSkills = allMatchedSkills.slice(offset, offset + pageSize);
    const pageSections = this.groupSkillsIntoSections(pageSkills, t);
    const s = totalCount === 1 ? "" : "s";
    const hint =
      totalCount <= 5
        ? `${totalCount} skill${s} matched - showing full detail.`
        : totalPages > 1
          ? `Page ${safePage}/${totalPages} (${totalCount} skills). Use page param to navigate. Narrow query for more detail.`
          : `${totalCount} skill${s} found. Use query to filter. ≤5 results = full detail.`;

    return {
      sections: pageSections,
      totalCount,
      matchedCount: totalCount,
      currentPage: safePage,
      totalPages,
      hint,
    };
  }

  /**
   * Group skill cards into sections by category
   */
  private static groupSkillsIntoSections(
    skills: SkillListItem[],
    t: SkillsT,
  ): SkillListSections {
    // Group skills by category
    const groupedByCategory = new Map<
      typeof SkillCategoryValue,
      SkillListItem[]
    >();

    for (const char of skills) {
      const existing = groupedByCategory.get(char.category) || [];
      existing.push(char);
      groupedByCategory.set(char.category, existing);
    }

    // Convert to sections array with metadata from CATEGORY_CONFIG
    // Sort by category order before returning
    // Flattened structure: sectionIcon, sectionTitle, sectionCount instead of nested sectionHeader
    return [...groupedByCategory.entries()]
      .map(([category, chars]) => {
        const config = CATEGORY_CONFIG[category];
        return {
          sectionIcon: config.icon,
          sectionTitle: t(config.category),
          sectionCount: chars.length,
          skills: chars,
          order: config.order,
        };
      })
      .filter((section) => section.skills.length > 0)
      .toSorted((a, b) => a.order - b.order)
      .map(
        ({
          sectionIcon,
          sectionTitle,
          sectionCount,
          skills: sectionSkills,
        }) => ({
          sectionIcon,
          sectionTitle,
          sectionCount,
          skills: sectionSkills,
        }),
      );
  }

  /**
   * Which of these stored skill references (`chat_messages.tone`, merged
   * `skill__variant` ids, legacy aliases) `getSkillById` would resolve for this
   * user. Same visibility rules, one query for the whole batch, so a reader can
   * drop references to removed or private skills instead of sending one 404
   * skill-get per message.
   */
  static async filterResolvableSkillIds(
    rawSkillIds: readonly string[],
    user: JwtPayloadType,
  ): Promise<Set<string>> {
    const resolvable = new Set<string>();
    const customByRaw = new Map<string, string>();
    for (const raw of new Set(rawSkillIds)) {
      const { skillId } = parseSkillId(raw);
      if (
        raw === LEGACY_NO_SKILL_SLUG ||
        skillId === NO_SKILL_ID ||
        DEFAULT_SKILLS.some((s) => s.id === skillId)
      ) {
        resolvable.add(raw);
      } else {
        customByRaw.set(raw, skillId);
      }
    }
    if (customByRaw.size === 0) {
      return resolvable;
    }

    const customIds = [...new Set(customByRaw.values())];
    const uuidIds = customIds.filter((id) => isUuid(id));
    const slugIds = customIds.filter((id) => !isUuid(id)).map(resolveIdAlias);
    const idCondition =
      uuidIds.length > 0 && slugIds.length > 0
        ? or(
            inArray(customSkills.id, uuidIds),
            inArray(customSkills.slug, slugIds),
          )
        : uuidIds.length > 0
          ? inArray(customSkills.id, uuidIds)
          : inArray(customSkills.slug, slugIds);
    const userId = user.id;
    const rows = await db
      .select({ id: customSkills.id, slug: customSkills.slug })
      .from(customSkills)
      .where(
        and(
          idCondition,
          userId
            ? or(eq(customSkills.userId, userId), publicCustomSkillCondition)
            : publicCustomSkillCondition,
        ),
      );
    const found = new Set<string>();
    for (const row of rows) {
      found.add(row.id);
      if (row.slug) {
        found.add(row.slug);
      }
    }
    for (const [raw, skillId] of customByRaw) {
      if (found.has(isUuid(skillId) ? skillId : resolveIdAlias(skillId))) {
        resolvable.add(raw);
      }
    }
    return resolvable;
  }

  /**
   * Get a single skill by ID
   */
  static async getSkillById(
    urlPathParams: { id: string },
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    source?:
      | "single-skill-endpoint"
      | "skill-landing-page"
      | "chat-selected-skill"
      | "chat-default-skill"
      | "skill-export"
      | "system-prompt"
      | "favorite-list"
      | "favorite-read"
      | "favorite-create"
      | "favorite-update"
      | "headless-test",
    request?: Pick<Request, "headers">,
    caller?: { platform: Platform; toolExecutionContext: ToolExecutionContext },
  ): Promise<ResponseType<SkillGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const { id: rawSkillId } = urlPathParams;
      const { skillId, variantId } = parseSkillId(rawSkillId);
      const userId = user.id;
      const idShape = isUuid(skillId)
        ? "uuid"
        : /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skillId)
          ? "slug"
          : "other";
      const lookupIdEvidence = {
        skillId: idShape !== "other" && skillId.length <= 128 ? skillId : null,
        variantId:
          variantId !== null &&
          variantId.length <= 128 &&
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(variantId)
            ? variantId
            : null,
        idShape,
        skillIdLength: skillId.length,
        hasExplicitVariant: variantId !== null,
      };

      logger.debug("Getting skill by ID", { ...lookupIdEvidence, userId });

      // Check default skills and NO_SKILL first (pure static projection)
      const builtInSkill = buildDefaultSkillFacts(rawSkillId, locale);
      if (builtInSkill) {
        return success<SkillGetResponseOutput>({
          ...builtInSkill,
          systemPrompt: getBuiltInSkillPrompts(skillId)?.systemPrompt ?? null,
        });
      }

      // Check custom skills by UUID or slug
      // Return skill if:
      // 1. User owns it (any ownershipType)
      // 2. It's PUBLIC (regardless of owner)
      const idCondition = SkillsRepository.resolveSkillIdCondition(skillId);
      const [customSkill] = await db
        .select()
        .from(customSkills)
        .where(
          and(
            idCondition,
            userId
              ? or(eq(customSkills.userId, userId), publicCustomSkillCondition)
              : publicCustomSkillCondition,
          ),
        )
        .limit(1);

      if (!customSkill) {
        // Older chat clients used "none" for the default selection. Give
        // an existing visible custom skill with that slug precedence.
        if (rawSkillId === LEGACY_NO_SKILL_SLUG) {
          return await SkillsRepository.getSkillById(
            { id: NO_SKILL_ID },
            user,
            logger,
            locale,
            source,
            request,
            caller,
          );
        }
        // Keep missing and inaccessible skills indistinguishable to clients.
        const [hidden] = await db
          .select({
            ownershipType: customSkills.ownershipType,
            id: customSkills.id,
            slug: customSkills.slug,
          })
          .from(customSkills)
          .where(idCondition)
          .limit(1)
          .catch(() => [{ ownershipType: "lookup-failed", id: "", slug: "" }]);
        // Legacy cortex file names ("<slug>-<variantId>") name a real skill.
        const legacyId =
          !hidden && variantId === null && idShape === "slug"
            ? await SkillsRepository.resolveLegacyVariantFileId(skillId, user)
            : null;
        if (legacyId) {
          return await SkillsRepository.getSkillById(
            { id: legacyId },
            user,
            logger,
            locale,
            source,
            request,
            caller,
          );
        }
        const notFound = fail({
          message: t("id.get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
        if (
          source === "skill-landing-page" &&
          user.isPublic &&
          rawSkillId === "null" &&
          !hidden
        ) {
          // A serialized null link has no destination. The public page
          // renders the standard 404 with a way back to the app.
          logger.info(OperationalOutcome.INVALID_SKILL_LANDING_LINK);
          return notFound;
        }
        if (
          userId &&
          source === "single-skill-endpoint" &&
          hidden?.ownershipType === SkillOwnershipType.USER &&
          !(await SkillsRepository.keepsSkillAsFavorite(userId, [
            hidden.id,
            hidden.slug,
          ]))
        ) {
          // A chat names the skill behind each answer. Kept in the browser from
          // another account, or shared, it can name a private one (prod
          // zWKGUyW4qBskooI0). Someone with a favorite for it lost a skill they
          // use, and stays a warning.
          return reportRefusal(
            logger,
            "info",
            OperationalOutcome.PRIVATE_SKILL_OTHER_ACCOUNT_REFUSED,
            { ...lookupIdEvidence },
            notFound,
          );
        }
        const matchesKnownModelId = Object.hasOwn(
          chatModelOptionsIndex,
          skillId,
        );
        const containsWhitespace = /\s/.test(skillId);
        const containsPathSeparator = /[/\\]/.test(skillId);
        const leadingId = /^[a-z0-9-]+/.exec(skillId)?.[0] ?? "";
        let requestHeaders: Pick<Headers, "get"> | undefined = request?.headers;
        if (!requestHeaders && source === "skill-landing-page") {
          try {
            requestHeaders = await headers();
          } catch {
            // The same lookup can run outside a request during prerendering.
          }
        }
        const referer = requestHeaders?.get("referer");
        const refererPath = referer ? URL.parse(referer)?.pathname : undefined;
        const refererPage =
          refererPath?.match(
            /^\/(?:[a-z]{2}-(?:[A-Z]{2}|GLOBAL)\/)?(threads|skills|skill|tools|story|create|user|subscription|help)(?:\/|$)/,
          )?.[1] ??
          (refererPath &&
          /^\/(?:[a-z]{2}-(?:[A-Z]{2}|GLOBAL)\/?)?$/.test(refererPath)
            ? "home"
            : undefined);
        const fetchSite = requestHeaders?.get("sec-fetch-site");
        const purpose = requestHeaders?.get("sec-purpose")?.split(";", 1)[0];
        const userAgent = requestHeaders?.get("user-agent") ?? null;
        const previewSlugPrefix = generateSlug(TEST_SKILL_NAME_PREFIX);
        let reason = idShape === "other" ? "invalid-id-shape" : "missing";
        if (hidden) {
          reason =
            hidden.ownershipType === "lookup-failed"
              ? "diagnostic-query-failed"
              : "not-visible";
        } else if (isRemovedSkillId(skillId)) {
          reason = "removed-legacy-skill";
        } else if (matchesKnownModelId) {
          reason = "model-id";
        }
        const reportedPageBuildId = readPageBuildId(
          requestHeaders?.get(PAGE_BUILD_HEADER_NAME) ?? null,
        );
        if (
          (reason === "missing" || reason === "invalid-id-shape") &&
          source === "skill-landing-page" &&
          user.isPublic &&
          requestHeaders !== undefined &&
          (sendsFetchMetadata(userAgentFamily(userAgent)) ||
            (userAgentFamily(userAgent) === "script" && !referer)) &&
          fetchSite === null &&
          requestHeaders.get("sec-fetch-mode") === null &&
          requestHeaders.get("sec-fetch-dest") === null &&
          reportedPageBuildId === null
        ) {
          // Chromium and Firefox attach Sec-Fetch-* to every HTTPS request, so
          // this caller only borrows a browser user agent, or it says that it is
          // a script and names no page it came from: it guesses addresses. A
          // broken link of ours also brings browsers, and those stay a warning.
          logger.info(OperationalOutcome.SCRIPTED_SKILL_LANDING_MISS, {
            idShape,
            skillIdLength: skillId.length,
          });
          return notFound;
        }
        return reportRefusal(
          logger,
          "warn",
          "Skill lookup found no skill visible to this user",
          {
            ...lookupIdEvidence,
            existsHidden: hidden?.ownershipType ?? null,
            matchesKnownModelId,
            isPublic: user.isPublic,
            refusalDetail: {
              source: source ?? null,
              dispatch: caller
                ? {
                    platform: caller.platform,
                    hasHttpRequest: request !== undefined,
                    hasToolCall:
                      caller.toolExecutionContext.callerToolCallId !==
                      undefined,
                    hasStreamContext:
                      caller.toolExecutionContext.aiMessageId !== undefined,
                    hasRemoteDispatch:
                      caller.toolExecutionContext.remoteHttpDispatch === true ||
                      caller.toolExecutionContext.remoteOriginInstanceId !==
                        undefined,
                  }
                : null,
              refererPage: refererPage ?? (refererPath ? "other" : null),
              requestMode: requestHeaders
                ? {
                    documentNavigation:
                      requestHeaders.get("sec-fetch-mode") === "navigate",
                    flight: requestHeaders.get("rsc") === "1",
                    routerPrefetch:
                      requestHeaders.get("next-router-prefetch") === "1" ||
                      requestHeaders.get("next-router-segment-prefetch") !==
                        null,
                    browserPrefetch:
                      purpose === "prefetch" ||
                      requestHeaders.get("purpose") === "prefetch",
                  }
                : null,
              edgeRequestId: readEdgeRequestId(
                requestHeaders?.get(REQUEST_ID_HEADER_NAME) ?? undefined,
              ),
              userAgentFamily: userAgentFamily(userAgent),
              crawlerUserAgentClaim:
                matchVerifiedCrawlerRule(userAgent)?.id ?? null,
              matchesPreviewSlugPrefix:
                idShape === "slug" &&
                (skillId === previewSlugPrefix ||
                  skillId.startsWith(`${previewSlugPrefix}-`)),
              fetchSite:
                ["same-origin", "same-site", "cross-site", "none"].find(
                  (value) => value === fetchSite,
                ) ?? null,
              reason,
              containsWhitespace,
              containsPathSeparator,
              ...(idShape === "other"
                ? {
                    invalidIdShapeFlags: {
                      hasUppercase: /[A-Z]/.test(skillId),
                      hasUnderscore: skillId.includes("_"),
                      hasNonAscii: /[^\x20-\x7e]/.test(skillId),
                      hasPunctuation: /[^a-zA-Z0-9_\s/-]/.test(skillId),
                    },
                    // Names what was glued to an address without keeping its text.
                    invalidIdParts: {
                      punctuation: [
                        ...new Set(skillId.match(/[!-,.:-@[-^`{-~]/g) ?? []),
                      ].join(""),
                      leadingIdLength: leadingId.length,
                      leadingSkillId: buildDefaultSkillFacts(leadingId, locale)
                        ? leadingId
                        : null,
                      extension: /\.[a-z0-9]{1,5}$/.exec(skillId)?.[0] ?? null,
                    },
                  }
                : {}),
              reportedPageBuildId,
              matchesNoSkillPlaceholder: false,
            },
          },
          notFound,
        );
      }

      // Fetch creator profile for USER-owned public skills
      let creatorProfile: SkillGetResponseOutput["creatorProfile"] = null;
      let favoritesCount = 0;

      // Count favorites (votes) for this skill (always use UUID, not slug)
      const [votesResult] = await db
        .select({ count: count() })
        .from(skillVotes)
        .where(eq(skillVotes.skillId, customSkill.id));
      favoritesCount = votesResult?.count ?? 0;

      // The caller's own vote direction on this skill (null = no vote).
      let userVote: SkillGetResponseOutput["userVote"] = null;
      if (userId) {
        const [ownVote] = await db
          .select({ direction: skillVotes.direction })
          .from(skillVotes)
          .where(
            and(
              eq(skillVotes.skillId, customSkill.id),
              eq(skillVotes.userId, userId),
            ),
          )
          .limit(1);
        userVote = ownVote?.direction ?? null;
      }

      // Fetch creator profile if skill is owned by a user (private or published)
      if (
        customSkill.ownershipType === SkillOwnershipType.USER ||
        customSkill.ownershipType === SkillOwnershipType.PUBLIC
      ) {
        const [creatorUser] = await db
          .select()
          .from(users)
          .where(eq(users.id, customSkill.userId))
          .limit(1);

        if (creatorUser) {
          const [refCode] = await db
            .select({ code: referralCodes.code })
            .from(referralCodes)
            .where(eq(referralCodes.ownerUserId, customSkill.userId))
            .limit(1);

          // Lead magnet config for this creator
          const [lmConfig] = await db
            .select({
              isActive: leadMagnetConfigs.isActive,
              headline: leadMagnetConfigs.headline,
              buttonText: leadMagnetConfigs.buttonText,
            })
            .from(leadMagnetConfigs)
            .where(eq(leadMagnetConfigs.userId, customSkill.userId))
            .limit(1);

          const resolvedCreatorSlug =
            creatorUser.creatorSlug ??
            creatorUser.publicName.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-");
          creatorProfile = {
            // Use creatorSlug as public identifier (never expose raw UUID)
            userId: resolvedCreatorSlug,
            creatorSlug: resolvedCreatorSlug,
            publicName: creatorUser.publicName,
            avatarUrl: creatorUser.avatarUrl ?? null,
            bio: creatorUser.bio ?? null,
            websiteUrl: creatorUser.websiteUrl ?? null,
            twitterUrl: creatorUser.twitterUrl ?? null,
            youtubeUrl: creatorUser.youtubeUrl ?? null,
            instagramUrl: creatorUser.instagramUrl ?? null,
            tiktokUrl: creatorUser.tiktokUrl ?? null,
            githubUrl: creatorUser.githubUrl ?? null,
            discordUrl: creatorUser.discordUrl ?? null,
            creatorAccentColor: creatorUser.creatorAccentColor ?? null,
            creatorHeaderImageUrl: creatorUser.creatorHeaderImageUrl ?? null,
            referralCode: refCode?.code ?? null,
            leadMagnetActive: lmConfig?.isActive ?? false,
            leadMagnetHeadline: lmConfig?.headline ?? null,
            leadMagnetButtonText: lmConfig?.buttonText ?? null,
          };
        }
      }

      // Return only response fields (exclude database fields like userId, createdAt, updatedAt)
      // Flattened response

      const storedVariants = customSkill.variants ?? [];
      const defaultVariant = pickSkillVariant(storedVariants, null);
      const storedMediaDefaults = getStoredSkillMediaDefaults(customSkill);
      const variants = defaultVariant
        ? storedVariants.map((variant) =>
            variant === defaultVariant
              ? { ...storedMediaDefaults, ...variant }
              : variant,
          )
        : Object.values(storedMediaDefaults).some(
              (value) => value !== undefined,
            )
          ? [
              {
                id: "default",
                isDefault: true,
                modelSelection: DEFAULT_CHAT_MODEL_SELECTION,
                ...storedMediaDefaults,
              },
            ]
          : [];

      return success<SkillGetResponseOutput>({
        internalId: customSkill.slug ? customSkill.id : null,
        icon: customSkill.icon,
        name: customSkill.name,
        tagline: customSkill.tagline,
        description: customSkill.description,
        category: customSkill.category,
        isPublic: customSkill.ownershipType === SkillOwnershipType.PUBLIC,
        systemPrompt: customSkill.systemPrompt,
        skillOwnership:
          customSkill.userId === userId
            ? SkillOwnershipType.USER
            : customSkill.ownershipType,
        compactTrigger: customSkill.compactTrigger ?? null,
        availableTools: storedTools(customSkill.availableTools),
        pinnedTools: storedTools(customSkill.pinnedTools),
        toolGuardrails: customSkill.toolGuardrails ?? null,
        variants: SkillsRepository.safeParseVariants(variants),
        longContent: customSkill.longContent ?? null,
        favoritesCount,
        creatorProfile,
        importedFrom: customSkill.importSource
          ? {
              platform: customSkill.importSource.platform,
              sourceUrl: customSkill.importSource.sourceUrl,
              creatorName: customSkill.importSource.creatorName,
              creatorUrl: customSkill.importSource.creatorUrl,
              avatarUrl: customSkill.avatarUrl ?? null,
            }
          : null,
        voteCount: customSkill.voteCount,
        userVote,
      });
    } catch (error) {
      logger.error("Failed to get skill by ID", parseError(error));
      return fail({
        message: t("id.get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Get the companionPrompt for a skill by ID.
   * Returns null if the skill has no companionPrompt or is not found.
   * Used by ai-run to auto-prepend the calling companion's soul fragment.
   */
  static async getCompanionPrompt(skillId: string): Promise<string | null> {
    // Default (built-in) skills
    const builtInPrompts = getBuiltInSkillPrompts(skillId);
    if (builtInPrompts) {
      return builtInPrompts.companionPrompt ?? null;
    }

    // Custom skill - DB lookup by UUID or slug (no user filter; caller already validated ownership)
    const idCondition = SkillsRepository.resolveSkillIdCondition(skillId);
    const [row] = await db
      .select({ companionPrompt: customSkills.companionPrompt })
      .from(customSkills)
      .where(idCondition)
      .limit(1);

    return row?.companionPrompt ?? null;
  }

  /**
   * Built-in skills whose public landing page (/skill/<id>) is open to
   * anonymous visitors. Static, no DB.
   */
  private static listPublicDefaultSkills(): Skill[] {
    return DEFAULT_SKILLS.filter((skill) => {
      const allowedRoles = skill.userRole ?? [UserPermissionRole.PUBLIC];
      return (
        skill.id !== NO_SKILL_ID &&
        allowedRoles.some((role) => role === UserPermissionRole.PUBLIC)
      );
    });
  }

  static listPublicDefaultSkillIds(): string[] {
    return SkillsRepository.listPublicDefaultSkills().map(({ id }) => id);
  }

  static listPublicDefaultSkillPages(locale: CountryLanguage): {
    id: string;
    name: string;
    tagline: string;
    category: typeof SkillCategoryValue;
  }[] {
    const { t } = scopedTranslation.scopedT(locale);
    return SkillsRepository.listPublicDefaultSkills().map((skill) => ({
      id: skill.id,
      name: t(skill.name),
      tagline: t(skill.tagline),
      category: skill.category,
    }));
  }

  /**
   * Community skills with an indexable landing page: PUBLIC + PUBLISHED and
   * not deleted (UNLISTED is link-only, drafts are private). Id = slug, UUID
   * for old rows without one. Feeds the sitemap.
   */
  static async listPublishedCommunitySkillPages(
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<
    ResponseType<
      {
        id: string;
        name: string;
        tagline: string;
        category: typeof SkillCategoryValue;
        updatedAt: Date;
      }[]
    >
  > {
    try {
      const rows = await db
        .select({
          id: customSkills.id,
          slug: customSkills.slug,
          name: customSkills.name,
          tagline: customSkills.tagline,
          category: customSkills.category,
          updatedAt: customSkills.updatedAt,
        })
        .from(customSkills)
        .where(publishedCommunitySkillCondition);
      return success(
        rows.map((row) => ({
          id: row.slug || row.id,
          name: row.name,
          tagline: row.tagline,
          category: row.category,
          updatedAt: row.updatedAt,
        })),
      );
    } catch (error) {
      logger.error(
        "Failed to list published community skill pages",
        parseError(error),
      );
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Resolve an indexable community skill's public slug (or legacy UUID). */
  static async resolvePublishedCommunitySkillPageId(
    id: string,
    logger: EndpointLogger,
  ): Promise<string | null> {
    try {
      const [row] = await db
        .select({ id: customSkills.id, slug: customSkills.slug })
        .from(customSkills)
        .where(
          and(
            SkillsRepository.resolveSkillIdCondition(id),
            publishedCommunitySkillCondition,
          ),
        )
        .limit(1);
      return row ? row.slug || row.id : null;
    } catch (error) {
      logger.error(
        "Failed to resolve published community skill page",
        parseError(error),
      );
      return null;
    }
  }

  /**
   * Create a new custom skill
   */
  static async createSkill(
    data: SkillCreateRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: SkillsT,
    /** Caller's stream/fixture context — threaded to the embedding sync so it
     *  records/replays under the run's fixture prefix instead of hitting live. */
    toolExecutionContext: ToolExecutionContext,
    relayed = false,
    forcedSlug?: string,
    importMetadata?: Pick<
      typeof customSkills.$inferInsert,
      | "avatarUrl"
      | "importSource"
      | "importSourceKey"
      | "skillType"
      | "status"
      | "publishedAt"
    >,
  ): Promise<ResponseType<SkillCreateResponseOutput>> {
    try {
      const userId = user.id;

      if (!userId) {
        return fail({
          message: t("post.errors.unauthorized.title"),
          errorType: ErrorResponseTypes.UNAUTHORIZED,
        });
      }

      logger.debug("Creating custom skill", {
        userId,
        name: data.name,
      });

      if (hasDuplicateSkillVariantIds(data.variants)) {
        return fail({
          message: t("post.variants.duplicateIds"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      // When relaying a remote create, use the origin's slug so slugs stay identical
      // across instances (cross-instance deletes and updates key on slug).
      const slug =
        forcedSlug ??
        (await SkillsRepository.generateUniqueSkillSlug(data.name));

      const defaultVariant = pickSkillVariant(data.variants, null);
      const mediaDefaults = {
        voiceModelSelection:
          defaultVariant?.voiceModelSelection ?? data.voiceModelSelection,
        sttModelSelection:
          defaultVariant?.sttModelSelection ?? data.sttModelSelection,
        imageGenModelSelection:
          defaultVariant?.imageGenModelSelection ?? data.imageGenModelSelection,
        musicGenModelSelection:
          defaultVariant?.musicGenModelSelection ?? data.musicGenModelSelection,
        videoGenModelSelection:
          defaultVariant?.videoGenModelSelection ?? data.videoGenModelSelection,
      };
      // Older API clients send selections as top-level fields. Keep their full
      // values in the default variant, including video filters and sort order.
      const variants = defaultVariant
        ? data.variants?.map((variant) =>
            variant === defaultVariant
              ? { ...variant, ...mediaDefaults }
              : variant,
          )
        : Object.values(mediaDefaults).some(
              (value) => value !== null && value !== undefined,
            )
          ? [
              {
                id: "default",
                isDefault: true,
                modelSelection: DEFAULT_CHAT_MODEL_SELECTION,
                ...mediaDefaults,
              },
            ]
          : data.variants;
      const videoSelection = mediaDefaults.videoGenModelSelection;

      const insertValues = {
        userId,
        slug,
        name: data.name,
        description: data.description,
        tagline: data.tagline,
        icon: data.icon,
        systemPrompt: data.systemPrompt,
        category: data.category,
        voiceModelSelection: SkillsRepository.normalizeTtsSelection(
          mediaDefaults.voiceModelSelection ?? null,
        ),
        sttModelSelection: SkillsRepository.normalizeSttSelection(
          mediaDefaults.sttModelSelection ?? null,
        ),
        imageVisionModelSelection: data.imageVisionModelSelection ?? null,
        videoVisionModelSelection: data.videoVisionModelSelection ?? null,
        audioVisionModelSelection: data.audioVisionModelSelection ?? null,
        imageGenModelSelection: SkillsRepository.normalizeImageGenSelection(
          mediaDefaults.imageGenModelSelection ?? null,
        ),
        musicGenModelSelection: mediaDefaults.musicGenModelSelection ?? null,
        videoGenModelId:
          videoSelection?.selectionType === ModelSelectionType.MANUAL
            ? videoSelection.manualModelId
            : null,
        variants,
        ownershipType: data.isPublic
          ? SkillOwnershipType.PUBLIC
          : SkillOwnershipType.USER,
        compactTrigger: data.compactTrigger ?? null,
        availableTools: data.availableTools ?? null,
        pinnedTools: data.pinnedTools ?? null,
        toolGuardrails: data.toolGuardrails ?? null,
        ...importMetadata,
      } satisfies typeof customSkills.$inferInsert;

      // When relaying, upsert so a stale same-slug row is refreshed rather than
      // throwing a unique-constraint violation.
      const [previous] = forcedSlug
        ? await db
            .select({
              userId: customSkills.userId,
              ownershipType: customSkills.ownershipType,
              status: customSkills.status,
              reportCount: customSkills.reportCount,
            })
            .from(customSkills)
            .where(
              and(
                eq(customSkills.slug, forcedSlug),
                eq(customSkills.userId, userId),
              ),
            )
            .limit(1)
        : [];
      const insert = db.insert(customSkills).values(insertValues);
      const [skill] = forcedSlug
        ? await insert
            .onConflictDoUpdate({
              target: customSkills.slug,
              set: {
                name: insertValues.name,
                description: insertValues.description,
                tagline: insertValues.tagline,
                icon: insertValues.icon,
                systemPrompt: insertValues.systemPrompt,
                category: insertValues.category,
                voiceModelSelection: insertValues.voiceModelSelection,
                sttModelSelection: insertValues.sttModelSelection,
                imageVisionModelSelection:
                  insertValues.imageVisionModelSelection,
                videoVisionModelSelection:
                  insertValues.videoVisionModelSelection,
                audioVisionModelSelection:
                  insertValues.audioVisionModelSelection,
                imageGenModelSelection: insertValues.imageGenModelSelection,
                musicGenModelSelection: insertValues.musicGenModelSelection,
                videoGenModelId: insertValues.videoGenModelId,
                variants: insertValues.variants,
                compactTrigger: insertValues.compactTrigger,
              },
              // Slugs are globally unique and the relayed slug is peer-chosen:
              // only refresh a row this user already owns. Another user's skill
              // with the same slug is left untouched (no row returned).
              setWhere: and(
                eq(customSkills.userId, userId),
                nonTestSkillCondition,
              ),
            })
            .returning()
        : await (
            importMetadata
              ? insert.onConflictDoNothing({
                  target: [customSkills.userId, customSkills.importSourceKey],
                })
              : insert
          ).returning();

      if (!skill && importMetadata) {
        return fail({
          message: t("post.errors.conflict.title"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      if (!skill) {
        logger.warn(
          "Relayed skill create rejected: slug owned by another user",
          {
            userId,
            slug,
          },
        );
        return fail({
          message: t("post.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      publishSkillListChange(skill, logger, previous);

      // Search finds the skill by its text
      if (skill) {
        trackPendingDbWork(
          syncSkillRows(userId, skill.slug ?? skill.id, {
            toolExecutionContext,
            logger,
          }),
        );
      }

      // The create event can add a private copy on the peer, including older peers.
      // Publication is a separate operation local to this instance.
      if (skill && !relayed) {
        createEndpointEmitter(createSkillDefinitions.POST, logger, user, {
          fanOut: !isTestSkill(skill.name, skill.slug),
        })("skill-created", {
          responseData: { id: skill.slug ?? skill.id },
          requestData: { ...data, isPublic: false },
        });
      }

      return success({
        success: t("post.success.title"),
        id: skill.slug,
      });
    } catch (error) {
      logger.error("Failed to create skill", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Update a custom skill
   */
  static async updateSkill(
    data: SkillUpdateRequestOutput,
    urlPathParams: { id: string },
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    /** Caller's stream/fixture context — threaded to the embedding sync so it
     *  records/replays under the run's fixture prefix instead of hitting live. */
    toolExecutionContext: ToolExecutionContext,
    platform: Platform,
  ): Promise<ResponseType<SkillUpdateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const userId = user.id;
      const { id: skillId } = urlPathParams;

      if (!userId) {
        return fail({
          message: t("id.patch.errors.unauthorized.title"),
          errorType: ErrorResponseTypes.UNAUTHORIZED,
        });
      }

      if (!Object.values(data).some((value) => value !== undefined)) {
        return fail({
          message: skillDetailTranslation.scopedT(locale).t("patch.noChanges"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (hasDuplicateSkillVariantIds(data.variants)) {
        return fail({
          message: t("post.variants.duplicateIds"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (
        data.variants?.length &&
        data.variants.filter((variant) => variant.isDefault).length !== 1
      ) {
        return fail({
          message: t("post.variants.defaultRequired"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const builtIn = DEFAULT_SKILLS.find((skill) => skill.id === skillId);
      if (builtIn) {
        // The copy keeps the built-in skill's rules unless the user drops them.
        const builtInGuardrails = builtIn.toolGuardrails;
        const derivedGuardrails =
          data.toolGuardrails === undefined
            ? (builtInGuardrails ?? null)
            : data.toolGuardrails;
        const refusal = refuseLoosenedGuardrails(
          locale,
          cortexActor({ toolExecutionContext, platform }),
          builtInGuardrails,
          derivedGuardrails,
        );
        if (refusal) {
          return refusal;
        }

        const name = data.name ?? t(builtIn.name);
        const derivedSlug =
          await SkillsRepository.generateUniqueSkillSlug(name);

        const template = buildDefaultSkillFacts(skillId, locale);
        const derivedVariants = data.variants ?? template?.variants ?? [];
        const derivedDefaultVariant = pickSkillVariant(derivedVariants, null);

        const [derivedSkill] = await db
          .insert(customSkills)
          .values({
            userId,
            slug: derivedSlug,
            name,
            description: data.description ?? t(builtIn.description),
            tagline: data.tagline ?? t(builtIn.tagline),
            icon: data.icon ?? builtIn.icon,
            systemPrompt:
              data.systemPrompt === undefined
                ? getBuiltInSkillPrompts(builtIn.id)?.systemPrompt
                : data.systemPrompt,
            category: data.category ?? builtIn.category,
            availableTools:
              data.availableTools === undefined
                ? template?.availableTools
                : data.availableTools,
            pinnedTools:
              data.pinnedTools === undefined
                ? template?.pinnedTools
                : data.pinnedTools,
            // Sync top-level columns from default variant for backward compat
            voiceModelSelection: SkillsRepository.normalizeTtsSelection(
              derivedDefaultVariant?.voiceModelSelection ?? null,
            ),
            sttModelSelection: SkillsRepository.normalizeSttSelection(
              derivedDefaultVariant?.sttModelSelection ?? null,
            ),
            imageVisionModelSelection:
              derivedDefaultVariant?.imageVisionModelSelection ?? null,
            videoVisionModelSelection:
              derivedDefaultVariant?.videoVisionModelSelection ?? null,
            audioVisionModelSelection:
              derivedDefaultVariant?.audioVisionModelSelection ?? null,
            imageGenModelSelection: SkillsRepository.normalizeImageGenSelection(
              derivedDefaultVariant?.imageGenModelSelection ?? null,
            ),
            musicGenModelSelection:
              derivedDefaultVariant?.musicGenModelSelection ?? null,
            videoGenModelId:
              derivedDefaultVariant?.videoGenModelSelection?.selectionType ===
                ModelSelectionType.MANUAL &&
              derivedDefaultVariant.videoGenModelSelection.manualModelId
                ? derivedDefaultVariant.videoGenModelSelection.manualModelId
                : null,
            variants: derivedVariants,
            ownershipType: data.isPublic
              ? SkillOwnershipType.PUBLIC
              : SkillOwnershipType.USER,
            compactTrigger:
              data.compactTrigger === undefined
                ? template?.compactTrigger
                : data.compactTrigger,
            toolGuardrails: derivedGuardrails,
          })
          .returning();

        // Deriving a custom skill from a built-in uses the same private create event.
        if (derivedSkill) {
          publishSkillListChange(derivedSkill, logger);
          createEndpointEmitter(createSkillDefinitions.POST, logger, user, {
            fanOut: !isTestSkill(derivedSkill.name, derivedSkill.slug),
          })("skill-created", {
            responseData: { id: derivedSkill.slug ?? derivedSkill.id },
            requestData: {
              name: derivedSkill.name,
              tagline: derivedSkill.tagline ?? "",
              icon: derivedSkill.icon,
              description: derivedSkill.description ?? "",
              category: derivedSkill.category,
              isPublic: false,
              systemPrompt: derivedSkill.systemPrompt || null,
              variants: derivedSkill.variants ?? undefined,
              availableTools: derivedSkill.availableTools,
              pinnedTools: derivedSkill.pinnedTools,
              toolGuardrails: derivedGuardrails,
              compactTrigger: derivedSkill.compactTrigger ?? null,
            },
          });
        }

        // Flattened response
        return success({
          success: t("id.patch.success.title"),
        });
      }

      logger.debug("Updating custom skill", { userId, skillId });

      // Get existing skill to compare icon (lookup by UUID or slug)
      const idCondition = SkillsRepository.resolveSkillIdCondition(skillId);
      const [existingSkill] = await db
        .select()
        .from(customSkills)
        .where(and(idCondition, eq(customSkills.userId, userId)))
        .limit(1);

      if (!existingSkill) {
        return fail({
          message: t("id.patch.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      if (data.toolGuardrails !== undefined) {
        const refusal = refuseLoosenedGuardrails(
          locale,
          cortexActor({ toolExecutionContext, platform }),
          existingSkill.toolGuardrails,
          data.toolGuardrails,
        );
        if (refusal) {
          return refusal;
        }
      }

      // Only update icon if it's different from existing, otherwise skip (undefined gets filtered out)
      const iconToUpdate =
        data.icon && data.icon !== existingSkill.icon ? data.icon : undefined;

      // Map isPublic to ownershipType
      const ownershipType =
        data.isPublic !== undefined
          ? data.isPublic
            ? SkillOwnershipType.PUBLIC
            : SkillOwnershipType.USER
          : undefined;

      // Prepare update values, excluding isPublic and including ownershipType
      // Normalize model selections: store null if same as platform default (defense-in-depth)
      // oxlint-disable-next-line no-unused-vars
      const { isPublic, ...dataWithoutIsPublic } = data;
      // Remove variants from spread — handled separately below
      const { variants: requestVariants, ...dataWithoutVariants } =
        dataWithoutIsPublic;

      const variantsToWrite = requestVariants ?? undefined;

      // Derive per-modality selections from the default variant (variants are now the source of truth)
      const updateDefaultVariant = pickSkillVariant(variantsToWrite, null);
      const videoSelection = updateDefaultVariant?.videoGenModelSelection;

      const updateValues = Object.fromEntries(
        Object.entries({
          ...dataWithoutVariants,
          icon: iconToUpdate,
          ownershipType,
          variants: variantsToWrite,
          // Derive per-modality columns from the default variant
          voiceModelSelection: variantsToWrite
            ? SkillsRepository.normalizeTtsSelection(
                updateDefaultVariant?.voiceModelSelection ?? null,
              )
            : undefined,
          sttModelSelection: variantsToWrite
            ? SkillsRepository.normalizeSttSelection(
                updateDefaultVariant?.sttModelSelection ?? null,
              )
            : undefined,
          imageGenModelSelection: variantsToWrite
            ? SkillsRepository.normalizeImageGenSelection(
                updateDefaultVariant?.imageGenModelSelection ?? null,
              )
            : undefined,
          musicGenModelSelection: variantsToWrite
            ? (updateDefaultVariant?.musicGenModelSelection ?? null)
            : undefined,
          videoGenModelId: variantsToWrite
            ? videoSelection?.selectionType === ModelSelectionType.MANUAL
              ? videoSelection.manualModelId
              : null
            : undefined,
        }).filter(([, value]) => value !== undefined),
      );

      const [updated] = await db
        .update(customSkills)
        .set({
          ...updateValues,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(customSkills.id, existingSkill.id),
            eq(customSkills.userId, userId),
          ),
        )
        .returning();

      if (!updated) {
        return fail({
          message: t("id.patch.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      publishSkillListChange(updated, logger, existingSkill);

      // Search finds the skill by its text
      trackPendingDbWork(
        syncSkillRows(userId, updated.slug ?? updated.id, {
          toolExecutionContext,
          logger,
        }),
      );

      // This op owns its `skill-updated` event. The payload is the updated skill's
      // response fields, keyed by the skill id on the event's urlPathParams. Locally
      // the framework merges them into the [id] DETAIL cache AND the client onEvent
      // rebuilds the LIST card; cross-instance (remoteEvent) the peer re-applies the
      // update.
      createEndpointEmitter(skillIdDefinitions.PATCH, logger, user, {
        urlPathParams: { id: existingSkill.slug ?? existingSkill.id },
        fanOut: !isTestSkill(updated.name, updated.slug),
        // PUBLIC skill → shared resource channel (all viewers); else owner's own.
        kindOverride:
          SkillsRepository.emitChannelForOwnership(ownershipType).kind,
      })("skill-updated", {
        requestData: {
          name: updated.name ?? null,
          icon: updated.icon ?? null,
          tagline: updated.tagline ?? null,
          description: updated.description ?? null,
          category: updated.category,
        },
      });

      if (
        updated.ownershipType === SkillOwnershipType.PUBLIC &&
        updated.status === SkillStatus.PUBLISHED
      ) {
        const publicSlug = updated.slug ?? updated.id;
        notifyIndexNowPaths(
          [`/skill/${encodeURIComponent(publicSlug)}`, "/skills"],
          logger,
          {
            lastmod: new Date().toISOString().slice(0, 10),
          },
        );
      }

      // Return the full updated skill to match GET response structure
      // Transform ownershipType: PATCH response only accepts "user" | "public", not "system"
      // Custom skills should never be "system", but TypeScript doesn't know this
      // Flattened response
      return success({
        success: t("id.patch.success.title"),
      });
    } catch (error) {
      logger.error("Failed to update skill", parseError(error));
      return fail({
        message: t("id.patch.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Delete a custom skill
   */
  static async deleteSkill(
    urlPathParams: { id: string },
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    toolExecutionContext: ToolExecutionContext,
    platform: Platform,
  ): Promise<ResponseType<SkillDeleteResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const userId = user.id;
      const { id: skillId } = urlPathParams;

      if (!userId) {
        return fail({
          message: t("id.delete.errors.unauthorized.title"),
          errorType: ErrorResponseTypes.UNAUTHORIZED,
        });
      }

      logger.debug("Deleting custom skill", { userId, skillId });

      const idCondition = SkillsRepository.resolveSkillIdCondition(skillId);
      const [existingSkill] = await db
        .select()
        .from(customSkills)
        .where(and(idCondition, eq(customSkills.userId, userId)))
        .limit(1);

      if (!existingSkill) {
        return fail({
          message: t("id.delete.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const refusal = refuseLoosenedGuardrails(
        locale,
        cortexActor({ toolExecutionContext, platform }),
        existingSkill.toolGuardrails,
        null,
      );
      if (refusal) {
        return refusal;
      }

      const skillReferenceIds = SkillsRepository.getSkillReferenceIds(
        existingSkill.id,
        existingSkill.slug,
      );

      const { result, removedFavorites } = await db.transaction(async (tx) => {
        const favorites = await tx
          .delete(chatFavorites)
          .where(
            and(
              eq(chatFavorites.userId, userId),
              skillReferenceIds.length === 1
                ? eq(chatFavorites.skillId, skillReferenceIds[0])
                : inArray(chatFavorites.skillId, skillReferenceIds),
            ),
          )
          .returning({ id: chatFavorites.id });

        const skills = await tx
          .delete(customSkills)
          .where(
            and(
              eq(customSkills.id, existingSkill.id),
              eq(customSkills.userId, userId),
            ),
          )
          .returning();
        return { result: skills, removedFavorites: favorites };
      });

      if (removedFavorites.length > 0) {
        publishFavoritesListChange(userId, logger);
      }
      if (result.length === 0) {
        return fail({
          message: t("id.delete.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const deleted = result[0];
      publishSkillListChange(deleted, logger);

      // This op owns its `skill-deleted` event (side-effect; the skill id rides on
      // urlPathParams). Locally its client onEvent removes the skill from the list;
      // cross-instance (remoteEvent) the peer's onRemoteEvent removes it by id.
      createEndpointEmitter(skillIdDefinitions.DELETE, logger, user, {
        urlPathParams: { id: deleted.slug ?? deleted.id },
        fanOut: !isTestSkill(deleted.name, deleted.slug),
        // PUBLIC skill → shared resource channel (all viewers); else owner's own.
        kindOverride: SkillsRepository.emitChannelForOwnership(
          deleted.ownershipType,
        ).kind,
      })("skill-deleted");

      if (
        deleted.ownershipType === SkillOwnershipType.PUBLIC &&
        deleted.status === SkillStatus.PUBLISHED
      ) {
        const publicSlug = deleted.slug ?? deleted.id;
        notifyIndexNowPaths(
          [`/skill/${encodeURIComponent(publicSlug)}`, "/skills"],
          logger,
        );
      }

      return success({
        name: deleted.name,
        tagline: deleted.tagline,
        icon: deleted.icon,
        category: deleted.category,
        ownershipType: deleted.ownershipType,
        systemPrompt: deleted.systemPrompt,
        createdAt: deleted.createdAt,
        updatedAt: deleted.updatedAt,
      });
    } catch (error) {
      logger.error("Failed to delete skill", parseError(error));
      return fail({
        message: t("id.delete.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Map a skill to a list item card
   * Uses SkillsRepositoryClient for all display field computation
   */
  private static mapSkillToListItem(
    id: string,
    char: {
      icon: IconKey | null;
      name: string | null;
      tagline: string | null;
      description: string | null;
      category: typeof SkillCategoryValue;
      modelSelection: ChatModelSelection | null | undefined;
      ownershipType: typeof SkillOwnershipTypeValue;
      voteCount: number | null;
      trustLevel: typeof SkillTrustLevelValue | null;
    },
    t: ReturnType<(typeof scopedTranslation)["scopedT"]>["t"],
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
    variantId?: string | null,
    variantName?: string | null,
    isVariant?: boolean,
    isDefault?: boolean,
  ): SkillListItem {
    // Single source of truth — delegate to the client builder so server-rendered
    // and onEvent-rebuilt cards are identical.
    return SkillsRepositoryClient.mapSkillToListItem(
      id,
      char,
      t,
      user,
      availability,
      variantId,
      variantName,
      isVariant,
      isDefault,
    );
  }

  /**
   * Expand a skill into list items using display-ready variant names.
   * Each variant produces one item (isVariant=true).
   */
  private static expandSkillVariants(
    char: {
      icon: IconKey | null;
      name: string | null;
      tagline: string | null;
      description: string | null;
      category: typeof SkillCategoryValue;
      ownershipType: typeof SkillOwnershipTypeValue;
      voteCount: number | null;
      trustLevel: typeof SkillTrustLevelValue | null;
      variants: Array<
        Pick<SkillVariant, "id" | "modelSelection" | "isDefault"> & {
          variantName: string;
        }
      >;
    },
    id: string,
    t: ReturnType<(typeof scopedTranslation)["scopedT"]>["t"],
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
  ): SkillListItem[] {
    return char.variants.map((variant) =>
      SkillsRepository.mapSkillToListItem(
        id,
        {
          ...char,
          modelSelection: variant.modelSelection,
        },
        t,
        user,
        availability,
        variant.id,
        variant.variantName,
        true,
        variant.isDefault ?? false,
      ),
    );
  }

  /**
   * Cross-instance applier for the `skill-created` event: re-run create on this
   * instance with the relayed request. Reuses createSkill so there is one path.
   * The relayed `id` is informational — the slug is regenerated locally.
   */
  static async applyRemoteSkillCreate({
    requestData,
    responseData,
    user,
    logger,
  }: RemoteEventHandlerProps<
    (typeof createSkillDefinitions)["POST"],
    "skill-created"
  >): Promise<void> {
    const { t } = scopedTranslation.scopedT(defaultLocale);
    // Use the origin's slug so slugs stay identical across instances — cross-instance
    // deletes/updates key on slug, so a mismatch silently fails.
    const remoteSlug = responseData?.id;
    if (isTestSkill(requestData.name, remoteSlug ?? "")) {
      return;
    }
    const privateRequest = { ...requestData, isPublic: false };
    const result = await this.createSkill(
      privateRequest,
      user,
      logger,
      t,
      // Relayed apply — no originating stream; thread-less root routes live.
      rootlessToolExecutionContext(),
      true,
      remoteSlug,
    );
    if (!result.success) {
      logger.error("Failed to apply remote skill create", {
        message: result.message,
      });
      return;
    }
    createEndpointEmitter(createSkillDefinitions.POST, logger, user, {
      fanOut: false,
    })("skill-created", {
      requestData: privateRequest,
      responseData: { id: result.data.id },
    });
  }

  /**
   * Apply a remote skill delete by skill id — for the side-effect `skill-deleted`
   * event where the id rides on urlPathParams (no payload). Called by
   * [id]/route.ts onRemoteEvent. `payload` is the empty side-effect data; it is
   * accepted (and ignored) so the route handler can stay a single expression that
   * uses it (route boilerplate forbids unused params / multi-statement bodies).
   */
  static async applyRemoteSkillDeleteById({
    urlPathParams,
    logger,
    user,
  }: RemoteEventHandlerProps<
    (typeof skillIdDefinitions)["DELETE"],
    "skill-deleted"
  >): Promise<void> {
    const skillId = urlPathParams.id;
    const { skillId: resolvedId } = parseSkillId(skillId);
    if (isTestSkill("", resolvedId)) {
      return;
    }
    // Capture the channel kind BEFORE the row is gone (the delete removes the
    // ownership we need to decide owner-vs-public delivery).
    const channel = await SkillsRepository.emitChannelBySkillId(skillId);
    try {
      const [local] = await db
        .select({ toolGuardrails: customSkills.toolGuardrails })
        .from(customSkills)
        .where(
          and(
            eq(customSkills.slug, resolvedId),
            eq(customSkills.userId, user.id),
            nonTestSkillCondition,
          ),
        )
        .limit(1);
      if (hasGuardrails(local?.toolGuardrails)) {
        logger.info("Relayed skill delete kept out by the skill's rules here", {
          skillId,
        });
        return;
      }
      // Peer-controlled slug: only delete the caller's own non-system skill.
      const deleted = await db
        .delete(customSkills)
        .where(
          and(
            eq(customSkills.slug, resolvedId),
            eq(customSkills.userId, user.id),
            nonTestSkillCondition,
            ne(customSkills.ownershipType, SkillOwnershipType.SYSTEM),
          ),
        )
        .returning();
      if (deleted.length === 0) {
        logger.warn("Relayed skill delete ignored: not owned by user", {
          userId: user.id,
          skillId,
        });
        return;
      }
      publishSkillListChange(deleted[0], logger);
    } catch (err) {
      logger.error("applyRemoteSkillDeleteById failed", parseError(err), {
        skillId,
      });
      return;
    }
    createEndpointEmitter(skillIdDefinitions.DELETE, logger, user, {
      urlPathParams: { id: skillId },
      kindOverride: channel.kind,
      fanOut: false,
    })("skill-deleted");
  }

  /**
   * Apply a partial update relayed from a peer's PATCH event.
   * Only updates the 5 display fields that ride on the event's requestFields.
   * Called by [id]/route.ts onRemoteEvent for "skill-updated".
   */
  static async applyRemoteSkillPartialUpdate({
    requestData,
    urlPathParams,
    logger,
    user,
  }: RemoteEventHandlerProps<
    (typeof skillIdDefinitions)["PATCH"],
    "skill-updated"
  >): Promise<void> {
    const skillId = urlPathParams.id;
    const { skillId: resolvedId } = parseSkillId(skillId);
    if (isTestSkill(requestData.name ?? "", resolvedId)) {
      return;
    }
    try {
      // Peer-controlled slug: only update the caller's own skill.
      const updated = await db
        .update(customSkills)
        .set({
          name: requestData.name,
          tagline: requestData.tagline,
          icon: requestData.icon,
          description: requestData.description,
          category: requestData.category,
        })
        .where(
          and(
            eq(customSkills.slug, resolvedId),
            eq(customSkills.userId, user.id),
            nonTestSkillCondition,
          ),
        )
        .returning();
      if (updated.length === 0) {
        logger.warn("Relayed skill update ignored: not owned by user", {
          userId: user.id,
          skillId,
        });
        return;
      }
      publishSkillListChange(updated[0], logger);
    } catch (err) {
      logger.error("applyRemoteSkillPartialUpdate failed", parseError(err), {
        skillId,
      });
      return;
    }
    const channel = await SkillsRepository.emitChannelBySkillId(skillId);
    createEndpointEmitter(skillIdDefinitions.PATCH, logger, user, {
      urlPathParams: { id: skillId },
      kindOverride: channel.kind,
      fanOut: false,
    })("skill-updated", {
      requestData,
    });
  }
}
