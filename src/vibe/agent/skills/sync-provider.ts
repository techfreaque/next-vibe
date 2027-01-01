import "server-only";

/**
 * Skills Sync Provider
 * Registers custom skills for cross-instance sync via the unified SyncProvider interface.
 *
 * Skill content syncs across instances. Publication and community metrics stay local.
 */
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { StandardSyncCursor } from "next-vibe/remote-connection/schema";
import {
  type SyncProvider,
  toStandardCursor,
} from "next-vibe/remote-connection/sync/provider";
import { z } from "zod";

import { VideoGenModelId } from "../media/video-generation/models";
import { hasGuardrails } from "./[id]/guardrail-changes";
import {
  customSkills,
  isTestSkill,
  type NewCustomSkill,
  nonTestSkillCondition,
} from "./db";
import { SkillOwnershipType, SkillStatus } from "./enum";
import { publishSkillListChange } from "./list/list-invalidation";
import { type SyncedSkill, syncedSkillSchema } from "./sync/full-event.schema";

export type { SyncedSkill };

// ─── Provider ────────────────────────────────────────────────────────────────

export const skillsSyncProvider: SyncProvider = {
  key: "skills",
  labelKey: "skills",

  async getCursor(userId): Promise<StandardSyncCursor> {
    const [row] = await db
      .select({ updatedAt: customSkills.updatedAt })
      .from(customSkills)
      .where(and(eq(customSkills.userId, userId), nonTestSkillCondition))
      .orderBy(sql`${customSkills.updatedAt} DESC`)
      .limit(1);

    return {
      updatedAt: row?.updatedAt.toISOString() ?? new Date(0).toISOString(),
    };
  },

  async serializeFromCursor(userId, cursor, logger) {
    const typedCursor = toStandardCursor(cursor);
    const fallbackCursor: StandardSyncCursor = typedCursor ?? {
      updatedAt: new Date(0).toISOString(),
    };
    try {
      // Serves EVERYTHING newer than the cursor. Rows are ordered ascending
      // by updatedAt so the cursor of the last served item is a valid
      // watermark. Tombstones (isDeleted) travel inline in the same ordered
      // stream.
      const rows = await db
        .select()
        .from(customSkills)
        .where(
          and(
            eq(customSkills.userId, userId),
            nonTestSkillCondition,
            typedCursor
              ? sql`date_trunc('milliseconds', ${customSkills.updatedAt}) > ${typedCursor.updatedAt}::timestamp`
              : undefined,
          ),
        )
        .orderBy(asc(customSkills.updatedAt));

      const items = rows.map((r): SyncedSkill => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        description: r.description,
        tagline: r.tagline,
        icon: r.icon,
        systemPrompt: r.systemPrompt ?? null,
        category: r.category,
        ownershipType: SkillOwnershipType.USER,
        voiceModelSelection: r.voiceModelSelection ?? null,
        sttModelSelection: r.sttModelSelection ?? null,
        imageVisionModelSelection: r.imageVisionModelSelection ?? null,
        videoVisionModelSelection: r.videoVisionModelSelection ?? null,
        audioVisionModelSelection: r.audioVisionModelSelection ?? null,
        imageGenModelSelection: r.imageGenModelSelection ?? null,
        musicGenModelSelection: r.musicGenModelSelection ?? null,
        videoGenModelId: r.videoGenModelId ?? null,
        variants: r.variants ?? null,
        compactTrigger: r.compactTrigger ?? null,
        memoryLimit: r.memoryLimit ?? null,
        availableTools: r.availableTools ?? null,
        pinnedTools: r.pinnedTools ?? null,
        deniedTools: r.deniedTools ?? null,
        skillType: r.skillType ?? null,
        companionPrompt: r.companionPrompt ?? null,
        longContent: r.longContent ?? null,
        updatedAt: r.updatedAt.toISOString(),
        ...(r.isDeleted ? { isDeleted: true } : {}),
      }));

      const lastIncluded = items[items.length - 1];
      return {
        json: JSON.stringify(items),
        // Cursor derived from the served items — the batch high-water mark.
        cursor: lastIncluded
          ? { updatedAt: lastIncluded.updatedAt }
          : fallbackCursor,
      };
    } catch (error) {
      logger.error("Failed to serialize skills for sync", parseError(error));
      // Serve nothing and keep the peer's cursor unchanged — never advance
      // past data that was not delivered.
      return { json: "[]", cursor: fallbackCursor };
    }
  },

  async upsertFromJson(json, userId, logger) {
    const remoteSkills = z
      .array(syncedSkillSchema)
      .parse(JSON.parse(json))
      .filter(({ name, slug }) => !isTestSkill(name, slug));
    let synced = 0;

    // Load existing skills for all incoming ids up front
    const remoteIds = remoteSkills.map((s) => s.id);
    const existingRows =
      remoteIds.length > 0
        ? await db
            .select({
              id: customSkills.id,
              userId: customSkills.userId,
              ownershipType: customSkills.ownershipType,
              status: customSkills.status,
              reportCount: customSkills.reportCount,
              updatedAt: customSkills.updatedAt,
              toolGuardrails: customSkills.toolGuardrails,
            })
            .from(customSkills)
            .where(
              and(
                inArray(customSkills.id, remoteIds),
                eq(customSkills.userId, userId),
                nonTestSkillCondition,
              ),
            )
        : [];
    const existingById = new Map(existingRows.map((r) => [r.id, r]));

    // New rows are collected and inserted in batches after the loop
    const insertRows: NewCustomSkill[] = [];

    for (const remoteSkill of remoteSkills) {
      try {
        if (remoteSkill.isDeleted) {
          // Tombstone: delete local skill, unless its rules bind the assistant
          // here: the delta does not say who deleted it.
          if (hasGuardrails(existingById.get(remoteSkill.id)?.toolGuardrails)) {
            logger.info("Synced skill delete kept out by the skill's rules", {
              id: remoteSkill.id,
            });
            continue;
          }
          const [deleted] = await db
            .delete(customSkills)
            .where(
              and(
                eq(customSkills.id, remoteSkill.id),
                eq(customSkills.userId, userId),
                nonTestSkillCondition,
              ),
            )
            .returning();
          if (deleted) {
            publishSkillListChange(deleted, logger);
          }
          existingById.delete(remoteSkill.id);
          synced++;
          continue;
        }

        // Match by UUID
        const existing = existingById.get(remoteSkill.id);

        const remoteTime = new Date(remoteSkill.updatedAt).getTime();

        const skillPayload = {
          name: remoteSkill.name,
          description: remoteSkill.description,
          tagline: remoteSkill.tagline,
          icon: remoteSkill.icon,
          systemPrompt: remoteSkill.systemPrompt ?? null,
          category: remoteSkill.category,
          voiceModelSelection: remoteSkill.voiceModelSelection ?? null,
          sttModelSelection: remoteSkill.sttModelSelection ?? null,
          imageVisionModelSelection:
            remoteSkill.imageVisionModelSelection ?? null,
          videoVisionModelSelection:
            remoteSkill.videoVisionModelSelection ?? null,
          audioVisionModelSelection:
            remoteSkill.audioVisionModelSelection ?? null,
          imageGenModelSelection: remoteSkill.imageGenModelSelection ?? null,
          musicGenModelSelection: remoteSkill.musicGenModelSelection ?? null,
          videoGenModelId:
            Object.values(VideoGenModelId).find(
              (id: string) => id === remoteSkill.videoGenModelId,
            ) ?? null,
          variants: remoteSkill.variants ?? null,
          compactTrigger: remoteSkill.compactTrigger ?? null,
          memoryLimit: remoteSkill.memoryLimit ?? null,
          availableTools: remoteSkill.availableTools ?? null,
          pinnedTools: remoteSkill.pinnedTools ?? null,
          deniedTools: remoteSkill.deniedTools ?? null,
          skillType: remoteSkill.skillType ?? null,
          companionPrompt: remoteSkill.companionPrompt ?? null,
          longContent: remoteSkill.longContent ?? null,
          updatedAt: new Date(remoteSkill.updatedAt),
        } satisfies Partial<NewCustomSkill>;

        if (existing) {
          // Last-writer-wins; tie → remote wins (deterministic tiebreak per spec)
          if (remoteTime >= existing.updatedAt.getTime()) {
            const [updated] = await db
              .update(customSkills)
              .set(skillPayload)
              .where(
                and(
                  eq(customSkills.id, remoteSkill.id),
                  eq(customSkills.userId, userId),
                  nonTestSkillCondition,
                  sql`date_trunc('milliseconds', ${customSkills.updatedAt}) <= ${remoteSkill.updatedAt}::timestamp`,
                ),
              )
              .returning();
            if (updated) {
              publishSkillListChange(updated, logger, existing);
            }
          }
        } else {
          // New skill — collected for batch insert below
          insertRows.push({
            id: remoteSkill.id,
            slug: remoteSkill.slug,
            userId,
            ...skillPayload,
            ownershipType: SkillOwnershipType.USER,
            status: SkillStatus.DRAFT,
          });
        }

        synced++;
      } catch (error) {
        logger.error("Failed to upsert shared skill", {
          id: remoteSkill.id,
          error: parseError(error).message,
        });
      }
    }

    // New skills - onConflictDoNothing handles slug uniqueness violations
    // (another user may already own that slug on this instance).
    for (let i = 0; i < insertRows.length; i += 1000) {
      const batch = insertRows.slice(i, i + 1000);
      try {
        const inserted = await db
          .insert(customSkills)
          .values(batch)
          .onConflictDoNothing()
          .returning();
        for (const skill of inserted) {
          publishSkillListChange(skill, logger);
        }
      } catch (error) {
        logger.error("Failed to upsert shared skill", parseError(error));
      }
    }

    return synced;
  },
};
