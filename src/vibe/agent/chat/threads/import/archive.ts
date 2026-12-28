import { Unzip, UnzipInflate } from "fflate";

import { CHAT_IMPORT_MAX_BYTES } from "./constants";

const CONVERSATION_ENTRY = /^conversations(?:-\d+)?\.json$/i;
const COMPRESSED_CHUNK_BYTES = 8 * 1024;

export type ImportTextResult =
  | { ok: true; texts: string[] }
  | {
      ok: false;
      reason:
        | "tooLarge"
        | "invalidZip"
        | "invalidJson"
        | "missingConversations";
    };

/** Runs in the parsing worker. Discard ZIP members other than conversation JSON. */
export function readImportText(bytes: Uint8Array): ImportTextResult {
  if (bytes.byteLength > CHAT_IMPORT_MAX_BYTES) {
    return { ok: false, reason: "tooLarge" };
  }
  const zip =
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    ((bytes[2] === 3 && bytes[3] === 4) || (bytes[2] === 5 && bytes[3] === 6));
  if (!zip) {
    try {
      return {
        ok: true,
        texts: [new TextDecoder("utf-8", { fatal: true }).decode(bytes)],
      };
    } catch {
      return { ok: false, reason: "invalidJson" };
    }
  }

  const texts = new Map<string, string>();
  const selected = new Set<string>();
  let expandedBytes = 0;
  let reason: "tooLarge" | "invalidZip" | undefined;
  const unzip = new Unzip((file) => {
    if (reason) {
      return;
    }
    const path = file.name.replaceAll("\\", "/");
    const basename = path.split("/").at(-1);
    if (
      !basename ||
      path.startsWith("__MACOSX/") ||
      !CONVERSATION_ENTRY.test(basename)
    ) {
      return;
    }
    if (selected.has(path)) {
      reason = "invalidZip";
      return;
    }
    selected.add(path);
    if ((file.originalSize ?? 0) > CHAT_IMPORT_MAX_BYTES - expandedBytes) {
      reason = "tooLarge";
      return;
    }

    const decoder = new TextDecoder("utf-8", { fatal: true });
    const parts: string[] = [];
    file.ondata = (error, chunk, final): void => {
      if (reason) {
        return;
      }
      if (error) {
        reason = "invalidZip";
        return;
      }
      expandedBytes += chunk.byteLength;
      if (expandedBytes > CHAT_IMPORT_MAX_BYTES) {
        reason = "tooLarge";
        file.terminate();
        return;
      }
      parts.push(decoder.decode(chunk, { stream: !final }));
      if (final) {
        texts.set(path, parts.join(""));
      }
    };
    file.start();
  });
  unzip.register(UnzipInflate);

  try {
    for (
      let offset = 0;
      offset < bytes.byteLength;
      offset += COMPRESSED_CHUNK_BYTES
    ) {
      const end = Math.min(offset + COMPRESSED_CHUNK_BYTES, bytes.byteLength);
      unzip.push(bytes.subarray(offset, end), end === bytes.byteLength);
      if (reason) {
        break;
      }
    }
  } catch {
    return { ok: false, reason: reason ?? "invalidZip" };
  }
  if (reason) {
    return { ok: false, reason };
  }
  if (selected.size !== texts.size) {
    return { ok: false, reason: "invalidZip" };
  }
  if (texts.size === 0) {
    return { ok: false, reason: "missingConversations" };
  }
  return {
    ok: true,
    texts: [...texts.entries()]
      .toSorted(([left], [right]) => left.localeCompare(right))
      .map(([, text]) => text),
  };
}
