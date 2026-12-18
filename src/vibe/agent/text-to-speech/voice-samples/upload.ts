/**
 * Upload the generated voice preview clips into the public voice sample
 * storage namespace of the instance this process is configured for
 * (CHAT_STORAGE_TYPE / S3_* / CHAT_STORAGE_PATH from the environment).
 *
 *   bun src/vibe/agent/text-to-speech/voice-samples/upload.ts [--dir=data/voice-samples]
 *
 * Writes storage objects only (the clip plus its metadata sidecar), never the
 * database. Fixed file ids make it idempotent: a clip already stored with the
 * same size is skipped, so a rerun only sends what is missing.
 */

import { existsSync } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";

import { getStorageAdapter } from "../../chat/storage";
import {
  VOICE_SAMPLE_EXTENSION,
  VOICE_SAMPLE_MIME_TYPE,
  VOICE_SAMPLE_STORAGE_NAMESPACE,
} from "./constants";
import { readLedger } from "./generate";

async function main(): Promise<number> {
  const dirArg = process.argv
    .slice(2)
    .find((arg) => arg.startsWith("--dir="))
    ?.slice("--dir=".length);
  const dir = path.resolve(dirArg ?? "data/voice-samples");
  const rows = await readLedger(path.join(dir, "ledger.jsonl"));
  const fileIds = [
    ...new Set(rows.filter((row) => row.ok).map((row) => row.fileId)),
  ];
  const storage = getStorageAdapter();
  let uploaded = 0;
  let skipped = 0;
  let missing = 0;
  let failed = 0;
  for (const fileId of fileIds) {
    const filename = `${fileId}.${VOICE_SAMPLE_EXTENSION}`;
    const file = path.join(dir, "clips", filename);
    if (!existsSync(file)) {
      missing++;
      continue;
    }
    const bytes = await fs.readFile(file);
    const stored = await storage.getFileStat(
      VOICE_SAMPLE_STORAGE_NAMESPACE,
      filename,
    );
    if (stored?.size === bytes.length) {
      skipped++;
      continue;
    }
    try {
      await storage.uploadFile(bytes, {
        filename,
        fileId,
        mimeType: VOICE_SAMPLE_MIME_TYPE,
        threadId: VOICE_SAMPLE_STORAGE_NAMESPACE,
      });
      uploaded++;
    } catch (error) {
      failed++;
      process.stderr.write(
        `upload failed for ${filename}: ${error instanceof Error ? error.message : String(error)}\n`,
      );
    }
  }
  process.stdout.write(
    `voice samples: ${uploaded} uploaded, ${skipped} already stored, ${missing} missing on disk, ${failed} failed (${fileIds.length} in the ledger)\n`,
  );
  return failed > 0 ? 1 : 0;
}

if (import.meta.main) {
  void main().then(
    (code) => {
      process.exitCode = code;
      return undefined;
    },
    (error: Error) => {
      process.stderr.write(`voice sample upload failed: ${error.message}\n`);
      process.exitCode = 1;
    },
  );
}
