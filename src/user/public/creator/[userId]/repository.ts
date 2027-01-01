/**
 * Public Creator Profile Repository
 */

import "server-only";

import { and, eq, or, sql } from "drizzle-orm";
import { DEFAULT_CHAT_MODEL_SELECTION } from "next-vibe/agent/ai-stream/constants";
import { getBestChatModel } from "next-vibe/agent/ai-stream/models";
import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { formatSkillId } from "next-vibe/agent/chat/slugify";
import { getModelDisplayName } from "next-vibe/agent/models/all-models";
import { modelProviders } from "next-vibe/agent/models/models";
import type { SkillVariantData } from "next-vibe/agent/skills/db";
import {
  customSkills,
  publishedCommunitySkillCondition,
} from "next-vibe/agent/skills/db";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { configScopedTranslation } from "@/env/i18n";
import { leadMagnetConfigs } from "@/lead-magnet/db";
import { referralCodes } from "@/referral/db";

import type { CreatorGetResponseOutput } from "./definition";
import type { CreatorT } from "./i18n";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The creator behind an address: an id, a chosen handle, or the public name
 * with hyphens. A handle wins over a name, and of old accounts that share a
 * name the one that holds it wins.
 */
export async function resolveCreator(param: string): Promise<{
  id: string;
  publicName: string;
  creatorSlug: string | null;
} | null> {
  const [creator] = await db
    .select({
      id: users.id,
      publicName: users.publicName,
      creatorSlug: users.creatorSlug,
    })
    .from(users)
    .where(
      UUID_PATTERN.test(param)
        ? eq(users.id, param)
        : or(
            eq(users.creatorSlug, param),
            eq(sql`lower(replace(${users.publicName}, ' ', '-'))`, param),
          ),
    )
    .orderBy(
      sql`${users.creatorSlug} IS NOT DISTINCT FROM ${param} DESC`,
      sql`${users.publicNameKey} IS NULL`,
      users.createdAt,
    )
    .limit(1);
  return creator ?? null;
}

export class CreatorProfileRepository {
  static async getCreatorProfile(
    urlPathParams: { userId: string },
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: CreatorT,
    viewer: JwtPayloadType,
  ): Promise<ResponseType<CreatorGetResponseOutput>> {
    try {
      const resolvedId = (await resolveCreator(urlPathParams.userId))?.id;

      if (!resolvedId) {
        return fail({
          message: t("get.errors.notFound.detail", {
            userId: urlPathParams.userId,
          }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const userId = resolvedId;
      const viewerAvailability = await getEnvAvailability();
      logger.debug("Getting creator profile", { userId });

      const [userResults, skillRows, referralResult, configRows] =
        await Promise.all([
          db.select().from(users).where(eq(users.id, userId)),
          db
            .select({
              id: customSkills.id,
              name: customSkills.name,
              tagline: customSkills.tagline,
              description: customSkills.description,
              icon: customSkills.icon,
              category: customSkills.category,
              ownershipType: customSkills.ownershipType,
              voteCount: customSkills.voteCount,
              trustLevel: customSkills.trustLevel,
              variants: customSkills.variants,
            })
            .from(customSkills)
            .where(
              and(
                eq(customSkills.userId, userId),
                publishedCommunitySkillCondition,
              ),
            ),
          db
            .select({ code: referralCodes.code })
            .from(referralCodes)
            .where(eq(referralCodes.ownerUserId, userId))
            .limit(1),
          db
            .select({
              headline: leadMagnetConfigs.headline,
              buttonText: leadMagnetConfigs.buttonText,
              isActive: leadMagnetConfigs.isActive,
            })
            .from(leadMagnetConfigs)
            .where(eq(leadMagnetConfigs.userId, userId))
            .limit(1),
        ]);

      if (userResults.length === 0) {
        return fail({
          message: t("get.errors.notFound.detail", { userId }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const user = userResults[0];
      const { t: configT } = configScopedTranslation.scopedT(locale);
      const appName = configT("appName");

      // Enrich skills with model display info, expanding multi-variant skills
      const skills = skillRows.flatMap((row) => {
        const variants: SkillVariantData[] | null = row.variants;
        const expandedVariants =
          variants && variants.length > 1 ? variants : null;
        const rows = expandedVariants
          ? expandedVariants.map((variant) => ({
              modelSelection: variant.modelSelection,
              variantId: variant.id,
              variantName: variant.displayName ?? variant.id,
              isVariant: true,
              isDefault: variant.isDefault ?? false,
            }))
          : [
              {
                modelSelection: variants?.[0]?.modelSelection,
                variantId: null,
                variantName: null,
                isVariant: false,
                isDefault: false,
              },
            ];
        return rows.map(
          ({
            modelSelection,
            variantId,
            variantName,
            isVariant,
            isDefault,
          }) => {
            const selection = modelSelection ?? DEFAULT_CHAT_MODEL_SELECTION;
            const bestModel = getBestChatModel(
              selection,
              viewer,
              viewerAvailability,
            );
            const modelId = bestModel?.id ?? null;
            const modelRow = bestModel
              ? {
                  modelIcon: bestModel.icon,
                  modelInfo: getModelDisplayName(
                    bestModel,
                    false,
                    viewerAvailability,
                  ),
                  modelProvider:
                    modelProviders[bestModel.provider]?.name ??
                    bestModel.provider,
                }
              : {
                  modelIcon: "sparkles" as const,
                  modelInfo: "Unknown Model",
                  modelProvider: "Unknown",
                };
            return {
              id: row.id,
              internalId: null,
              skillId: formatSkillId(row.id, variantId),
              category: row.category,
              icon: row.icon ?? "sparkles",
              modelId,
              name: row.name,
              description: row.description,
              tagline: row.tagline,
              ownershipType: row.ownershipType,
              voteCount: row.voteCount,
              trustLevel: row.trustLevel,
              variantId,
              variantName,
              isVariant,
              isDefault,
              ...modelRow,
            };
          },
        );
      });

      const referralCode = referralResult[0]?.code ?? null;
      const cfg = configRows[0];
      const leadMagnetActive = cfg?.isActive ?? false;
      const leadMagnetHeadline = cfg?.isActive ? (cfg.headline ?? null) : null;
      const leadMagnetButtonText = cfg?.isActive
        ? (cfg.buttonText ?? null)
        : null;

      logger.debug("Creator profile retrieved", {
        userId,
        skillCount: skills.length,
      });

      return success({
        publicName: user.publicName,
        avatarUrl: user.avatarUrl ?? null,
        bio: user.bio ?? null,
        websiteUrl: user.websiteUrl ?? null,
        twitterUrl: user.twitterUrl ?? null,
        youtubeUrl: user.youtubeUrl ?? null,
        instagramUrl: user.instagramUrl ?? null,
        tiktokUrl: user.tiktokUrl ?? null,
        githubUrl: user.githubUrl ?? null,
        facebookUrl: user.facebookUrl ?? null,
        discordUrl: user.discordUrl ?? null,
        tribeUrl: user.tribeUrl ?? null,
        rumbleUrl: user.rumbleUrl ?? null,
        odyseeUrl: user.odyseeUrl ?? null,
        nostrUrl: user.nostrUrl ?? null,
        gabUrl: user.gabUrl ?? null,
        creatorAccentColor: user.creatorAccentColor ?? null,
        creatorHeaderImageUrl: user.creatorHeaderImageUrl ?? null,
        referralCode,
        appName,
        leadMagnetActive,
        leadMagnetHeadline,
        leadMagnetButtonText,
        skills,
      });
    } catch (error) {
      logger.error("Error getting creator profile", parseError(error));
      return fail({
        message: t("get.errors.internal.detail", {
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
