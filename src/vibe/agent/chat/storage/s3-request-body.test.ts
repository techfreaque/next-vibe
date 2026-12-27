import { createHash } from "node:crypto";
import net from "node:net";

import { afterAll, beforeAll, expect, mock, spyOn, test } from "bun:test";

const BODY_BYTES = 24 * 1024 * 1024;
const received: { length: string | null; sha256: string }[] = [];
let failNextBody = false;

const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  maxRequestBodySize: 2 * BODY_BYTES,
  async fetch(request) {
    const body = new Uint8Array(await request.arrayBuffer());
    if (body.byteLength > 1024 * 1024) {
      received.push({
        length: request.headers.get("content-length"),
        sha256: createHash("sha256").update(body).digest("hex"),
      });
      if (failNextBody) {
        failNextBody = false;
        return new Response(null, { status: 503 });
      }
    }
    return new Response(null, { headers: { ETag: '"fixture"' } });
  },
});

beforeAll(() => {
  void mock.module("../../env", () => ({
    agentEnv: {
      CHAT_STORAGE_TYPE: "s3",
      S3_ENDPOINT: server.url.origin,
      S3_REGION: "us-east-1",
      S3_BUCKET: "fixture-media",
      S3_ACCESS_KEY_ID: "fixture-access-key",
      S3_SECRET_ACCESS_KEY: "fixture-secret-key",
    },
  }));
});

afterAll(async () => {
  await server.stop(true);
});

const bytes = Buffer.alloc(BODY_BYTES);
for (let i = 0; i < BODY_BYTES; i += 4096) {
  bytes.writeUInt32LE(i, i);
}
const sha256 = createHash("sha256").update(bytes).digest("hex");
const metadata = {
  threadId: "thread-1",
  filename: "clip.mp4",
  mimeType: "video/mp4",
};

test("a large upload reaches the socket in slices, complete and with its length", async () => {
  const { S3StorageAdapter } = await import("./s3-adapter");
  const adapter = new S3StorageAdapter();
  const writes = spyOn(net.Socket.prototype, "write");
  await adapter.uploadFile(bytes, metadata);
  const sizes = writes.mock.calls.map(([chunk]) => chunk.length);
  writes.mockRestore();
  expect(received.splice(0)).toEqual([{ length: String(BODY_BYTES), sha256 }]);
  expect(sizes.length).toBeGreaterThan(BODY_BYTES / (64 * 1024) - 1);
  expect(Math.max(...sizes)).toBeLessThanOrEqual(64 * 1024);
});

test("a retried upload sends the whole body again", async () => {
  const { S3StorageAdapter } = await import("./s3-adapter");
  const adapter = new S3StorageAdapter();
  failNextBody = true;
  await adapter.uploadFile(bytes, metadata);
  expect(received.splice(0)).toEqual([
    { length: String(BODY_BYTES), sha256 },
    { length: String(BODY_BYTES), sha256 },
  ]);
});

test("a multipart part goes the same way", async () => {
  const { S3StorageAdapter } = await import("./s3-adapter");
  const adapter = new S3StorageAdapter();
  await adapter.uploadMultipartPart(
    {
      threadId: "thread-1",
      fileId: "file-1",
      storedFilename: "file-1.mp4",
      uploadId: "upload-1",
    },
    1,
    bytes,
  );
  expect(received.splice(0)).toEqual([{ length: String(BODY_BYTES), sha256 }]);
});
