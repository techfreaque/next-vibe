import { closeSync, constants, fstatSync, openSync, readSync } from "node:fs";
import { basename } from "node:path";

import { z } from "zod";

import type { WidgetData } from "../../../core/utils/json";
import { resolveInputPath } from "./input-path";

const limitsSchema = z.object({
  bytes: z.number().int().positive(),
  count: z.number().int().positive(),
});

/** An explicit @path is opened on the CLI machine before any remote dispatch. */
export function readBinaryAttachmentFlags(
  key: string,
  value: WidgetData,
  field: z.core.$ZodType | undefined,
): WidgetData {
  if (!(field instanceof z.ZodType)) {
    return value;
  }
  const limits = limitsSchema.safeParse(field.meta()?.cliBinaryAttachments);
  if (!limits.success) {
    return value;
  }
  const entries = Array.isArray(value) ? value : [value];
  if (entries.length > limits.data.count) {
    return entries;
  }
  let remaining = limits.data.bytes;
  return entries.map((entry) => {
    if (typeof entry !== "string" || !entry.startsWith("@")) {
      return entry;
    }
    const path = resolveInputPath(entry.slice(1));
    try {
      const file = openSync(path, constants.O_RDONLY | constants.O_NONBLOCK);
      try {
        const stat = fstatSync(file);
        const { size } = stat;
        if (!stat.isFile() || size === 0 || size > remaining) {
          // oxlint-disable-next-line restricted/no-throw -- CLI action reports invalid flags
          throw new Error(
            "expected a non-empty file within the attachment size limit",
          );
        }
        const bytes = Buffer.alloc(size + 1);
        let offset = 0;
        while (offset < bytes.length) {
          const length = readSync(
            file,
            bytes,
            offset,
            bytes.length - offset,
            offset,
          );
          if (!length) {
            break;
          }
          offset += length;
        }
        if (offset !== size) {
          // oxlint-disable-next-line restricted/no-throw -- CLI action reports invalid flags
          throw new Error("file changed while it was read");
        }
        remaining -= size;
        return {
          filename: basename(path),
          contentBase64: bytes.subarray(0, size).toString("base64"),
        };
      } finally {
        closeSync(file);
      }
    } catch (error) {
      // oxlint-disable-next-line restricted/no-throw -- CLI action reports invalid flags
      throw new Error(
        `Cannot read --${key} "${entry}": ${error instanceof Error ? error.message : String(error)}`,
        { cause: error },
      );
    }
  });
}
