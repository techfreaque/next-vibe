/**
 * A guest's favorites live in the browser, where no migration reaches them.
 * When a companion gets a new default mode, this puts it in front of the saved
 * ones, once per mode, so that a guest who deletes it does not get it back.
 * Accounts get the same from a database migration.
 */

import type { EndpointLogger } from "next-vibe/logger/types";
import { storage } from "next-vibe/ui/lib/storage";
import { z } from "zod";

import { pickedChatModelId } from "../../ai-stream/models";
import { STORAGE_KEYS } from "../../chat/constants";
import {
  ensureUniqueSlug,
  formatSkillId,
  generateFavoriteSlug,
  parseSkillId,
} from "../../chat/slugify";
import { COMPANION_SKILLS, type SkillVariant } from "../config";

const offeredSchema = z.record(z.string(), z.string());
const favoritesSchema = z.array(
  z.looseObject({
    id: z.string(),
    skillId: z.string(),
    position: z.number(),
    customVariantName: z.string().nullish(),
    memoryEnabled: z.boolean().nullish(),
  }),
);
const settingsSchema = z.looseObject({
  activeFavoriteId: z.string().nullish(),
  selectedSkill: z.string().nullish(),
  selectedModel: z.string().nullish(),
});

type LocalFavorite = z.infer<typeof favoritesSchema>[number];
type LocalSettings = z.infer<typeof settingsSchema>;

async function read<T>(
  key: string,
  schema: z.ZodType<T>,
  logger: EndpointLogger,
): Promise<T | null> {
  const stored = await storage.getItem(key, logger);
  if (!stored) {
    return null;
  }
  try {
    return schema.safeParse(JSON.parse(stored)).data ?? null;
  } catch {
    // The owner of the key reports broken content when it reads it.
    return null;
  }
}

/** What every saved mode holds, chosen or not. */
const OWN_ROW_KEYS = new Set(["id", "skillId", "position", "memoryEnabled"]);

/** No own name, model, voice or other setting on a saved mode. */
function isUntouched(favorite: LocalFavorite): boolean {
  return (
    favorite.memoryEnabled !== false &&
    Object.entries(favorite).every(
      ([key, value]) =>
        OWN_ROW_KEYS.has(key) || value === null || value === undefined,
    )
  );
}

/** The settings of a guest who never left the former default, on the new one. */
function moveToNewDefault(
  settings: LocalSettings,
  former: LocalFavorite,
  formerVariant: SkillVariant,
  added: LocalFavorite,
): LocalSettings | null {
  const { skillId } = parseSkillId(former.skillId);
  const { activeFavoriteId, selectedSkill, selectedModel, ...rest } = settings;
  const formerModel: string | null = pickedChatModelId(
    formerVariant.modelSelection,
  );
  if (
    !isUntouched(former) ||
    (activeFavoriteId !== former.id && activeFavoriteId !== former.skillId) ||
    (selectedSkill &&
      selectedSkill !== skillId &&
      selectedSkill !== former.skillId) ||
    (selectedModel && selectedModel !== formerModel)
  ) {
    return null;
  }
  // Without a stored model the selection follows the default.
  return {
    ...rest,
    activeFavoriteId: added.id,
    ...(selectedSkill && {
      selectedSkill: selectedSkill === skillId ? skillId : added.skillId,
    }),
  };
}

export async function completeLocalDefaultModes(
  logger: EndpointLogger,
): Promise<void> {
  const offered =
    (await read(STORAGE_KEYS.OFFERED_DEFAULT_MODES, offeredSchema, logger)) ??
    {};
  const open = COMPANION_SKILLS.flatMap(({ id, variants }) => {
    const index = variants.findIndex((variant) => variant.isDefault);
    const variant = variants[index];
    return variant && offered[id] !== variant.id
      ? [{ skillId: id, variant, former: variants[index + 1] }]
      : [];
  });
  if (open.length === 0) {
    return;
  }

  let favorites =
    (await read(STORAGE_KEYS.FAVORITE_CHARACTERS, favoritesSchema, logger)) ??
    [];
  let settings = await read(STORAGE_KEYS.CHAT_SETTINGS, settingsSchema, logger);
  let added = false;
  let moved = false;
  for (const { skillId, variant, former } of open) {
    const saved = favorites.filter(
      (favorite) => parseSkillId(favorite.skillId).skillId === skillId,
    );
    const mergedId = formatSkillId(skillId, variant.id);
    if (
      saved.length === 0 ||
      saved.some((favorite) => favorite.skillId === mergedId)
    ) {
      continue;
    }
    const position = Math.min(...saved.map((favorite) => favorite.position));
    const mode: LocalFavorite = {
      id: ensureUniqueSlug(
        generateFavoriteSlug({ skillSlug: skillId, variantId: variant.id }),
        favorites.map((favorite) => favorite.id),
      ),
      skillId: mergedId,
      voiceModelSelection: null,
      modelSelection: null,
      customIcon: null,
      position,
    };
    favorites = [
      ...favorites.map((favorite) =>
        favorite.position >= position
          ? { ...favorite, position: favorite.position + 1 }
          : favorite,
      ),
      mode,
    ];
    added = true;
    const formerRow =
      former &&
      saved.find(
        (favorite) =>
          favorite.skillId === formatSkillId(skillId, former.id) &&
          (settings?.activeFavoriteId === favorite.id ||
            settings?.activeFavoriteId === favorite.skillId),
      );
    const next =
      settings && former && formerRow
        ? moveToNewDefault(settings, formerRow, former, mode)
        : null;
    if (next) {
      settings = next;
      moved = true;
    }
  }

  if (added) {
    await storage.setItem(
      STORAGE_KEYS.FAVORITE_CHARACTERS,
      JSON.stringify(favorites),
      logger,
    );
  }
  if (moved) {
    await storage.setItem(
      STORAGE_KEYS.CHAT_SETTINGS,
      JSON.stringify(settings),
      logger,
    );
  }
  await storage.setItem(
    STORAGE_KEYS.OFFERED_DEFAULT_MODES,
    JSON.stringify({
      ...offered,
      ...Object.fromEntries(
        open.map(({ skillId, variant }) => [skillId, variant.id]),
      ),
    }),
    logger,
  );
}

let completion: Promise<void> | undefined;

/** Favorites and settings load side by side: both wait for the same one run. */
export function localDefaultModesReady(logger: EndpointLogger): Promise<void> {
  completion ??= completeLocalDefaultModes(logger);
  return completion;
}
