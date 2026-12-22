import { mkdir, mkdtemp, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { z } from "zod";

import type { WidgetData } from "../../../core/utils/json";

const fileSchema = z.object({
  base64: z.base64(),
  mime: z.string(),
});

const extensions = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/heic", "heic"],
  ["application/pdf", "pdf"],
]);

export async function savePrivateCliFiles(
  data: Record<string, WidgetData>,
  fields: readonly string[],
): Promise<Record<string, WidgetData>> {
  const output = { ...data };
  const files = fields.flatMap((field) => {
    const value = output[field];
    if (value === undefined || value === null) {
      return [];
    }
    const { mime, base64 } = fileSchema.parse(value);
    const extension = extensions.get(mime) ?? "bin";
    return [{ field, mime, filename: `${field}.${extension}`, base64 }];
  });
  if (files.length === 0) {
    return output;
  }

  const root = join(process.cwd(), ".tmp");
  await mkdir(root, { recursive: true, mode: 0o700 });
  const dir = await mkdtemp(join(root, "private-files-"));
  const created: string[] = [];
  try {
    for (const { field, filename, mime, base64 } of files) {
      const path = join(dir, filename);
      // The directory is private and unique to this invocation.
      created.push(path);
      await writeFile(path, Buffer.from(base64, "base64"), {
        mode: 0o600,
        flag: "wx",
      });
      output[field] = { mime, path };
    }
  } catch (error) {
    await Promise.all(
      created.map((path) => unlink(path).catch(() => undefined)),
    );
    return Promise.reject(error);
  }
  return output;
}
