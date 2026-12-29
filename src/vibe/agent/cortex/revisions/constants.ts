/**
 * What server and widgets share about versions (client-safe).
 */
import { dateSchema } from "next-vibe/core/definition/common.schema";
import { z } from "zod";

import { CortexRevisionSourceDB } from "./enum";

/** Newest changes kept per file. The change just made is always kept. */
export const CORTEX_REVISION_LIMITS_PER_FILE = 100;

/** Where a file as it is now comes from. */
export const lastChangeSchema = z.object({
  /** Null on versions stored before 2026-12-11. */
  source: z.enum(CortexRevisionSourceDB).nullable(),
  at: dateSchema,
  /** Takes back everything done with it: cortex-undo. */
  changeId: z.string(),
  /** The chat it was made in, or the report of the night. By path. */
  from: z.string().optional(),
});

export type CortexLastChange = z.infer<typeof lastChangeSchema>;

/** What a version changed first, in its own words. */
export const firstChangeSchema = z.object({
  text: z.string(),
  /** These words were taken away, and nothing was written. */
  removed: z.boolean(),
});

export type CortexFirstChange = z.infer<typeof firstChangeSchema>;

/**
 * One id for calls made together, so that they are one change to undo. A
 * person's screen sends it; a model's calls belong to its message anyway.
 */
export const togetherSchema = z.uuid().optional();
