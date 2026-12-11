/**
 * Reads one file out of a ZIP archive (stored or deflated), enough for the
 * single-file open-data downloads the registers publish. Server-only (zlib).
 */

import "server-only";

import { inflateRawSync } from "node:zlib";

const END_OF_CENTRAL_DIRECTORY = 0x06054b50;
const CENTRAL_DIRECTORY_ENTRY = 0x02014b50;
const LOCAL_FILE_HEADER = 0x04034b50;

/** Returns the bytes of the first entry whose name ends with `suffix`. */
export function readZipEntry(
  archive: Uint8Array,
  suffix: string,
): Uint8Array | null {
  const view = new DataView(
    archive.buffer,
    archive.byteOffset,
    archive.byteLength,
  );
  let end = -1;
  for (let offset = archive.length - 22; offset >= 0; offset -= 1) {
    if (view.getUint32(offset, true) === END_OF_CENTRAL_DIRECTORY) {
      end = offset;
      break;
    }
  }
  if (end < 0) {
    return null;
  }
  const entryCount = view.getUint16(end + 10, true);
  let cursor = view.getUint32(end + 16, true);
  const decoder = new TextDecoder("utf-8");
  for (let index = 0; index < entryCount; index += 1) {
    if (
      cursor + 46 > archive.length ||
      view.getUint32(cursor, true) !== CENTRAL_DIRECTORY_ENTRY
    ) {
      return null;
    }
    const method = view.getUint16(cursor + 10, true);
    const compressedSize = view.getUint32(cursor + 20, true);
    const nameLength = view.getUint16(cursor + 28, true);
    const extraLength = view.getUint16(cursor + 30, true);
    const commentLength = view.getUint16(cursor + 32, true);
    const localOffset = view.getUint32(cursor + 42, true);
    const name = decoder.decode(
      archive.subarray(cursor + 46, cursor + 46 + nameLength),
    );
    cursor += 46 + nameLength + extraLength + commentLength;
    if (!name.endsWith(suffix)) {
      continue;
    }
    if (view.getUint32(localOffset, true) !== LOCAL_FILE_HEADER) {
      return null;
    }
    const dataStart =
      localOffset +
      30 +
      view.getUint16(localOffset + 26, true) +
      view.getUint16(localOffset + 28, true);
    const data = archive.subarray(dataStart, dataStart + compressedSize);
    if (method === 0) {
      return data;
    }
    if (method === 8) {
      return new Uint8Array(inflateRawSync(data));
    }
    return null;
  }
  return null;
}
