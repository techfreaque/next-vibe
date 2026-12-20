import { z } from "zod";

import { canonChangeSchema } from "../canon/model";
import { STORY_IMPORT_ESTIMATED_CREDITS } from "./constants";

export const storyImportSchema = z.object({
  fileId: z.uuid(),
  name: z.string(),
  path: z.string(),
  total: z.number().int().positive(),
  indexed: z.number().int().nonnegative(),
  estimatedCredits: z.literal(STORY_IMPORT_ESTIMATED_CREDITS),
});

export const storyPassageSchema = z.object({
  fileId: z.uuid(),
  path: z.string(),
  ordinal: z.number().int().nonnegative(),
  section: z.string().nullable(),
  startLine: z.number().int().positive(),
  endLine: z.number().int().positive(),
  text: z.string(),
});

export const storySuggestionSchema = canonChangeSchema.extend({
  source: storyPassageSchema,
});

export const storyImportListSchema = z.object({
  canManage: z.boolean(),
  files: z.array(storyImportSchema),
  nextPage: z.number().int().positive().nullable(),
  passages: z.array(storyPassageSchema),
  suggestions: z.array(storySuggestionSchema),
});

export type StoryImport = z.infer<typeof storyImportSchema>;
export type StoryImportList = z.infer<typeof storyImportListSchema>;
export type StorySuggestion = z.infer<typeof storySuggestionSchema>;
