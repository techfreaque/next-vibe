import { Readable } from "node:stream";

import { expect, test } from "bun:test";

import { streamS3NodeBody } from "./s3-body-stream";

test("reads the S3 response bytes to completion", async () => {
  const source = Readable.from([Buffer.from([0, 1]), Buffer.from([254, 255])]);
  const body = streamS3NodeBody(source);

  expect([...new Uint8Array(await new Response(body).arrayBuffer())]).toEqual([
    0, 1, 254, 255,
  ]);
});

test("cancellation destroys the source while its next read is pending", async () => {
  const started = Promise.withResolvers<void>();
  const source = new Readable({
    read(): void {
      started.resolve();
    },
  });
  const reader = streamS3NodeBody(source).getReader();
  const pendingRead = reader.read();
  await started.promise;

  source.push(Buffer.from([1, 2, 3]));
  await reader.cancel();

  expect(source.destroyed).toBe(true);
  await expect(pendingRead).resolves.toEqual({ value: undefined, done: true });
});

test("a source checksum failure rejects the response body", async () => {
  const failure = new Error("fixture checksum mismatch");
  const source = new Readable({
    read(): void {
      this.destroy(failure);
    },
  });
  const reader = streamS3NodeBody(source).getReader();

  await expect(reader.read()).rejects.toBe(failure);
});
