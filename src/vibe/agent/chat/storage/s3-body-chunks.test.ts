import { Readable } from "node:stream";

import { expect, test } from "bun:test";

import { joinInTurns } from "../../media/shared/join-in-turns";
import { s3BodyChunks } from "./s3-body-stream";

const bytes = Buffer.from(
  Uint8Array.from({ length: 300_001 }, (_, i) => i % 251),
);
const parts = [
  bytes.subarray(0, 7),
  bytes.subarray(7, 200_000),
  bytes.subarray(200_000),
];

const webBody = (
  chunks: Uint8Array[],
): { transformToWebStream: () => ReadableStream } => ({
  transformToWebStream: () =>
    new ReadableStream({
      start(controller): void {
        chunks.forEach((chunk) => controller.enqueue(chunk));
        controller.close();
      },
    }),
});

// The first version of joinInTurns in readFileBytes knew only the Node stream
// and would have reported a stored file as missing when the SDK gave the other.
test.each([
  ["Node", (): Parameters<typeof s3BodyChunks>[0] => Readable.from(parts)],
  ["Web", (): Parameters<typeof s3BodyChunks>[0] => webBody(parts)],
])("a %s stream body arrives byte for byte", async (_kind, body) => {
  const read = await joinInTurns(s3BodyChunks(body()), bytes.byteLength);
  expect(read.equals(bytes)).toBe(true);
  await expect(
    joinInTurns(s3BodyChunks(body()), bytes.byteLength + 1),
  ).rejects.toThrow("Body ended after");
});
