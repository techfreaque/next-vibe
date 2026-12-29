/**
 * The saved slot (chat_favorites row) a turn runs with. Every setting of a
 * slot travels with it: tools, extra prompt text, memory limit, compaction,
 * voice and media picks. The rule itself is `pickSlot`, shared with the
 * composer.
 */

import "server-only";

import { and, asc, eq, isNotNull, isNull } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ChatModelId } from "../../ai-stream/models";
import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { chatSettings } from "../../chat/settings/db";
import { formatSkillId, isUuid, parseSkillId } from "../../chat/slugify";
import {
  chatFavorites,
  FAVORITE_CONFIG_COLUMNS,
  type FavoriteConfig,
} from "../favorites/db";
import {
  buildFavoriteConfig,
  resolveFavoriteConfig,
} from "../favorites/repository";
import { pickSlot } from "../favorites/slot-rule";
import { SkillsRepository } from "../repository";
import { resolveSlotModel } from "./resolver";

export interface TurnSlotParams {
  user: JwtPayloadType;
  /** Named by the caller of a headless run: used as is. */
  favoriteIdOverride: string | undefined;
  /** A guest's own slot, or the one a peer instance forwards with its turn. */
  clientFavorite: FavoriteConfig | null | undefined;
  threadId: string | null | undefined;
  /** The browser holds this chat: there is no row to remember a slot in. */
  isIncognito: boolean;
  /** An incognito chat that already has messages is not a new one. */
  hasHistory: boolean;
  /** A person sends in the chat, not a sub-agent, schedule or revival. */
  interactive: boolean;
  skill: string | null | undefined;
  model: ChatModelId | undefined;
  logger: EndpointLogger;
}

export async function resolveTurnSlot(
  params: TurnSlotParams,
): Promise<FavoriteConfig | null> {
  const { user, favoriteIdOverride, clientFavorite, skill, logger } = params;
  const userId = user.isPublic ? undefined : user.id;

  // A run by skill name alone carries a stand-in without any settings, its id
  // being the skill. It names no slot, so the account's own ones still count.
  const namesSkillOnly =
    userId !== undefined && clientFavorite?.id === clientFavorite?.skillId;
  if (clientFavorite && !namesSkillOnly) {
    const { skillId, variantId } = parseSkillId(clientFavorite.skillId);
    if (
      skill &&
      !favoriteIdOverride &&
      parseSkillId(skill).skillId !== skillId
    ) {
      logger.debug("[Slot] Sent favorite belongs to another skill - ignored", {
        favoriteId: clientFavorite.id,
        turnSkill: skill,
      });
      return null;
    }
    return buildFavoriteConfig({
      ...clientFavorite,
      skillId,
      variantId: variantId ?? clientFavorite.variantId,
    });
  }
  if (!userId) {
    return null;
  }
  if (favoriteIdOverride) {
    return resolveFavoriteConfig(favoriteIdOverride, userId);
  }

  const [rows, [thread]] = await Promise.all([
    db
      .select({ ...FAVORITE_CONFIG_COLUMNS, slug: chatFavorites.slug })
      .from(chatFavorites)
      .where(eq(chatFavorites.userId, userId))
      .orderBy(asc(chatFavorites.position)),
    params.threadId && !params.isIncognito
      ? db
          .select({
            userId: chatThreads.userId,
            favoriteId: chatThreads.defaultFavoriteId,
            model: chatThreads.defaultModel,
            skill: chatThreads.defaultSkill,
          })
          .from(chatThreads)
          .where(eq(chatThreads.id, params.threadId))
          .limit(1)
      : [],
  ]);
  if (rows.length === 0) {
    return null;
  }

  const isNew = params.isIncognito
    ? !params.hasHistory
    : thread === undefined ||
      (thread.userId === userId &&
        thread.model === null &&
        thread.skill === null &&
        !(await hasReply(params.threadId)));
  const [settings] =
    isNew && params.interactive
      ? await db
          .select({ favoriteId: chatSettings.activeFavoriteId })
          .from(chatSettings)
          .where(eq(chatSettings.userId, userId))
          .limit(1)
      : [];

  const turnSkill = skill ? await canonicalSkill(skill) : null;
  const slots = await Promise.all(
    rows.map(async ({ slug, ...config }) => {
      const skillId = await canonicalSkill(
        formatSkillId(config.skillId, config.variantId),
      );
      return {
        id: slug || config.id,
        rowId: config.id,
        skillId,
        // Only a slot of exactly this skill is ever compared by model.
        modelId:
          skillId === turnSkill
            ? await resolveSlotModel(config, userId, user)
            : null,
        config,
      };
    }),
  );
  const slot = pickSlot({
    slots,
    // A slot belongs to its owner: whoever answers in someone else's chat
    // never gets the one that chat remembers.
    rememberedId: thread?.userId === userId ? thread.favoriteId : null,
    accountId: settings?.favoriteId,
    skill: turnSkill,
    modelId: params.model,
  });
  logger.debug("[Slot] Resolved", {
    favoriteId: slot?.rowId ?? null,
    skill: turnSkill,
    isNew,
  });
  return slot?.config ?? null;
}

/** Without a pick or a finished reply the composer shows the account's slot. */
async function hasReply(threadId: string | null | undefined): Promise<boolean> {
  if (!threadId) {
    return false;
  }
  const [reply] = await db
    .select({ id: chatMessages.id })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        eq(chatMessages.role, ChatMessageRole.ASSISTANT),
        isNotNull(chatMessages.model),
        isNull(chatMessages.errorType),
      ),
    )
    .limit(1);
  return reply !== undefined;
}

/** One spelling per skill: rows and turns may hold a custom skill's id or slug. */
async function canonicalSkill(merged: string): Promise<string> {
  const { skillId, variantId } = parseSkillId(merged);
  return formatSkillId(
    isUuid(skillId)
      ? await SkillsRepository.resolveCanonicalSkillId(skillId)
      : skillId,
    variantId,
  );
}

/**
 * Write the slot of a chat's first turn on the chat, so a later pick in the
 * account cannot change it. Never overwrites a pick.
 */
export async function rememberThreadSlot(params: {
  threadId: string;
  userId: string;
  slot: FavoriteConfig;
}): Promise<void> {
  const { threadId, userId, slot } = params;
  if (!isUuid(slot.id)) {
    return;
  }
  await db
    .update(chatThreads)
    .set({ defaultFavoriteId: slot.id })
    .where(
      and(
        eq(chatThreads.id, threadId),
        eq(chatThreads.userId, userId),
        isNull(chatThreads.defaultFavoriteId),
      ),
    );
}

/** The slot under the id its card has in the picker; null once it is deleted. */
export async function shownSlotId(
  favoriteId: string | null,
  user: JwtPayloadType,
): Promise<string | null> {
  if (user.isPublic || !isUuid(favoriteId ?? "")) {
    return favoriteId;
  }
  const [row] = await db
    .select({ id: chatFavorites.id, slug: chatFavorites.slug })
    .from(chatFavorites)
    .where(
      and(
        eq(chatFavorites.id, favoriteId ?? ""),
        eq(chatFavorites.userId, user.id),
      ),
    )
    .limit(1);
  return row ? row.slug || row.id : null;
}

/**
 * What a chat stores for a picked slot: the row id of the caller's own slot,
 * null for one that is not theirs. A guest's slots live in the browser, so
 * their local id is stored as it is.
 */
export async function storableSlotId(
  favoriteId: string | null,
  user: JwtPayloadType,
): Promise<string | null> {
  if (favoriteId === null || user.isPublic) {
    return favoriteId;
  }
  return (await resolveFavoriteConfig(favoriteId, user.id))?.id ?? null;
}
