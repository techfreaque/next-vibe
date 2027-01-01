import "server-only";

import { mapInSlices } from "next-vibe/core/utils/concurrency";
import { parseJsonData } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { z } from "zod";

export type ModelList<T> =
  | { ok: true; models: T[] }
  | { ok: false; error: string };

/**
 * Reads a provider's `{ data: [...] }` model list. Such a list has hundreds of
 * entries with many fields each, so other requests run in between.
 * One invalid entry fails the list, unless its schema catches that itself.
 */
export async function readModelList<TSchema extends z.ZodType>(
  json: string,
  modelSchema: TSchema,
): Promise<ModelList<z.infer<TSchema>>> {
  try {
    const list = parseJsonData(json);
    const entries =
      list && typeof list === "object" && !Array.isArray(list)
        ? list["data"]
        : undefined;
    if (!Array.isArray(entries)) {
      return { ok: false, error: "the answer has no model list" };
    }
    return {
      ok: true,
      models: await mapInSlices(entries, (entry) => modelSchema.parse(entry)),
    };
  } catch (error) {
    return { ok: false, error: parseError(error).message };
  }
}
