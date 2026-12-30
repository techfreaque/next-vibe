/** The last release that was read back from Hugging Face. The page shows it. */

import "server-only";

import { eq } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { platformKv } from "../../cortex/db";
import { PUBLICATION_KV_KEY } from "./constants";

const publicationSchema = z.object({
  version: z.string(),
  publishedOn: z.string(),
  url: z.string().url(),
  commit: z.string(),
  /** SHA-256 of each table by path. */
  tables: z.record(z.string(), z.string()),
});

export type DatasetPublication = z.infer<typeof publicationSchema>;

/** Null before the first release. */
export async function readPublication(
  logger: EndpointLogger,
): Promise<DatasetPublication | null> {
  try {
    const [row] = await db
      .select({ value: platformKv.value })
      .from(platformKv)
      .where(eq(platformKv.key, PUBLICATION_KV_KEY))
      .limit(1);
    return row ? publicationSchema.parse(JSON.parse(row.value)) : null;
  } catch (error) {
    logger.error("[RefusalDataset] stored publication is unreadable", {
      error: parseError(error).message,
    });
    return null;
  }
}

export async function writePublication(
  publication: DatasetPublication,
): Promise<void> {
  const value = JSON.stringify(publication);
  await db
    .insert(platformKv)
    .values({ key: PUBLICATION_KV_KEY, value })
    .onConflictDoUpdate({
      target: platformKv.key,
      set: { value, updatedAt: new Date() },
    });
}
