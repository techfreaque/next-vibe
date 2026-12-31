import "server-only";

import { decodeUtf8 } from "../../tools/run-code/file-types";
import type { VirtualReadResult } from "./resolver";

/** A larger file is read up to here and not edited. */
export const MACHINE_TEXT_MAX_BYTES = 2 * 1024 * 1024;

/** What a file of a machine holds, and whether that is all of it as it is. */
export function machineFile(
  bytes: Buffer,
  size: number,
  updatedAt: string,
): VirtualReadResult {
  if (size > bytes.length) {
    return {
      // Without the character the limit cuts through.
      content: new TextDecoder("utf-8", { ignoreBOM: true }).decode(bytes, {
        stream: true,
      }),
      nodeType: "file",
      updatedAt,
      partial: { reason: "too-large", size },
    };
  }
  const text = decodeUtf8(bytes);
  return text === null
    ? {
        content: bytes.toString("utf8"),
        nodeType: "file",
        updatedAt,
        partial: { reason: "not-text", size },
      }
    : { content: text, nodeType: "file", updatedAt };
}
