/**
 * Favorites Database Schema
 * Database tables for user favorites (character + model settings combos)
 */

import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { iconSchema } from "next-vibe/core/definition/common.schema";
import { users } from "next-vibe/identity/user/db";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";

import type { ChatModelSelection } from "../../ai-stream/models";
import type { NativeRunOptions } from "../../ai-stream/providers/native-agent/options/schema";
import type {
  AudioVisionModelSelection,
  ImageVisionModelSelection,
  VideoVisionModelSelection,
} from "../../ai-stream/vision-models";
import type { ToolConfigItem } from "../../chat/settings/definition";
import type { ImageGenModelSelection } from "../../media/image-generation/models";
import type { MusicGenModelSelection } from "../../media/music-generation/models";
import type { SttModelSelection } from "../../media/speech-to-text/models";
import type { VoiceModelSelection } from "../../media/text-to-speech/models";
import type { VideoGenModelSelection } from "../../media/video-generation/models";
import { VariantsMode, VariantsModeDB } from "./enum";

/**
 * Favorites Table
 * Stores user favorites (character + model settings combos)
 * Users can have multiple favorites for the same character with different settings
 * skillId can be null for model-only setups
 */
export const chatFavorites = pgTable(
  "chat_favorites",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // Human-readable slug (unique per user, auto-generated from skill+variant or customVariantName)
    slug: text("slug").notNull().default(""),

    // Owner
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    // Skill reference
    // Note: DB column is "character_id", mapped to skillId in code
    skillId: text("character_id").notNull(),

    // Variant reference - null means "no variant / skill default"
    variantId: text("variant_id"),

    // Per (user, companion) coverage flag, mirrored onto every row for that
    // companion. ALL = user holds every variant of this companion (new variants
    // introduced later are auto-added); SOME = user picked an explicit subset.
    // A single explicitly-added favorite defaults to SOME.
    variantsMode: text("variants_mode", { enum: VariantsModeDB })
      .notNull()
      .default(VariantsMode.SOME),

    // Custom variant display name (overrides skill variant's default name)
    customVariantName: text("custom_variant_name"),

    // Custom icon (emoji or icon identifier)
    customIcon: text("custom_icon").$type<IconKey>(),

    // Voice model selection (null = cascade to skill → user settings → system default)
    voiceModelSelection: jsonb(
      "voice_model_selection",
    ).$type<VoiceModelSelection>(),

    // STT model selection (null = cascade to user settings → system default)
    sttModelSelection: jsonb("stt_model_selection").$type<SttModelSelection>(),

    // Vision model selections per modality (null = cascade to user settings → system default)
    imageVisionModelSelection: jsonb(
      "image_vision_model_selection",
    ).$type<ImageVisionModelSelection>(),
    videoVisionModelSelection: jsonb(
      "video_vision_model_selection",
    ).$type<VideoVisionModelSelection>(),
    audioVisionModelSelection: jsonb(
      "audio_vision_model_selection",
    ).$type<AudioVisionModelSelection>(),

    // Image/music/video gen model selections (null = cascade to skill → user settings → system default)
    imageGenModelSelection: jsonb(
      "image_gen_model_selection",
    ).$type<ImageGenModelSelection>(),
    musicGenModelSelection: jsonb(
      "music_gen_model_selection",
    ).$type<MusicGenModelSelection>(),
    videoGenModelSelection: jsonb(
      "video_gen_model_selection",
    ).$type<VideoGenModelSelection>(),

    // Model selection (stores only MANUAL or FILTERS, null means use character defaults)
    modelSelection: jsonb("model_selection").$type<ChatModelSelection>(),
    position: integer("position").notNull(),
    color: text("color"),

    // Auto-compacting token threshold (null = fall through to character/settings default)
    compactTrigger: integer("compact_trigger"),

    // Memory per answer in tokens (null = custom skill, then DEFAULT_MEMORY_LIMIT)
    memoryLimit: integer("memory_limit"),
    memoryEnabled: boolean("memory_enabled").default(true).notNull(),

    // Tool configuration - null = fall through to character/settings default
    availableTools: jsonb("active_tools").$type<ToolConfigItem[] | null>(),
    pinnedTools: jsonb("visible_tools").$type<ToolConfigItem[] | null>(),
    // Additional tool blocks on top of skill defaults
    deniedTools: jsonb("denied_tools").$type<ToolConfigItem[] | null>(),

    // User-level prompt customization - appended to skill's systemPrompt
    promptAppend: text("prompt_append"),

    // Sub-agent favorite override: which favorite config sub-agents spawned by this favorite inherit
    // null = task isolation (sub-agents get skill systemPrompt + companionPrompt only, no user favorites)
    // set = sub-agents inherit that favorite's model + tool config (power-user override)
    subAgentFavoriteId: uuid("sub_agent_favorite_id"),

    // Folder, access and effort for a model on the owner's own subscription.
    // Paths belong to this computer, so they never leave the instance.
    nativeOptions: jsonb("native_options").$type<NativeRunOptions>(),

    // Usage stats
    useCount: integer("use_count").default(0).notNull(),
    lastUsedAt: timestamp("last_used_at"),

    // Timestamps
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    userSlugIdx: unique("chat_favorites_user_slug_idx").on(
      table.userId,
      table.slug,
    ),
  }),
);

/**
 * Relations
 */
export const chatFavoritesRelations = relations(chatFavorites, ({ one }) => ({
  user: one(users, {
    fields: [chatFavorites.userId],
    references: [users.id],
  }),
}));

/**
 * Schema for selecting favorites
 */
export const selectChatFavoriteSchema = createSelectSchema(chatFavorites, {
  customIcon: iconSchema.nullable(),
});

/**
 * Schema for inserting favorites
 */
export const insertChatFavoriteSchema = createInsertSchema(chatFavorites, {
  customIcon: iconSchema.nullable(),
});

export type ChatFavorite = typeof chatFavorites.$inferSelect;
export type NewChatFavorite = typeof chatFavorites.$inferInsert;

/**
 * Config subset of ChatFavorite - everything the server needs for cascade resolution.
 */
export type FavoriteConfig = Pick<
  ChatFavorite,
  | "id"
  | "skillId"
  | "variantId"
  | "modelSelection"
  | "voiceModelSelection"
  | "sttModelSelection"
  | "imageVisionModelSelection"
  | "videoVisionModelSelection"
  | "audioVisionModelSelection"
  | "imageGenModelSelection"
  | "musicGenModelSelection"
  | "videoGenModelSelection"
  | "availableTools"
  | "pinnedTools"
  | "deniedTools"
  | "compactTrigger"
  | "memoryLimit"
  | "promptAppend"
> &
  Partial<Pick<ChatFavorite, "memoryEnabled">>;

export const FAVORITE_CONFIG_COLUMNS = {
  id: chatFavorites.id,
  skillId: chatFavorites.skillId,
  // variantId is load-bearing for model resolution: resolveFavorite passes it
  // to the skill-variant cascade to pick THIS favorite's variant (e.g.
  // native-image → gemini-3.1-flash-image-preview). Omitting it made the cascade
  // fall back to the skill's DEFAULT variant (budget → deepseek), so a favorite's
  // resolved chat model silently diverged from the model the stream actually ran.
  variantId: chatFavorites.variantId,
  modelSelection: chatFavorites.modelSelection,
  voiceModelSelection: chatFavorites.voiceModelSelection,
  sttModelSelection: chatFavorites.sttModelSelection,
  imageVisionModelSelection: chatFavorites.imageVisionModelSelection,
  videoVisionModelSelection: chatFavorites.videoVisionModelSelection,
  audioVisionModelSelection: chatFavorites.audioVisionModelSelection,
  imageGenModelSelection: chatFavorites.imageGenModelSelection,
  musicGenModelSelection: chatFavorites.musicGenModelSelection,
  videoGenModelSelection: chatFavorites.videoGenModelSelection,
  availableTools: chatFavorites.availableTools,
  pinnedTools: chatFavorites.pinnedTools,
  deniedTools: chatFavorites.deniedTools,
  compactTrigger: chatFavorites.compactTrigger,
  memoryLimit: chatFavorites.memoryLimit,
  memoryEnabled: chatFavorites.memoryEnabled,
  promptAppend: chatFavorites.promptAppend,
} as const;
