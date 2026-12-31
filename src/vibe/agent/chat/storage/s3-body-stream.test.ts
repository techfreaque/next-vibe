import { createServer, get, type IncomingMessage } from "node:http";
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

test("chunks kept until the end still hold their own bytes over HTTP", async () => {
  const file = Buffer.allocUnsafe(12 * 1024 * 1024);
  for (let i = 0; i < file.length; i += 4) {
    file.writeUInt32LE(i, i);
  }
  const server = createServer((...[, response]) => response.end(file));
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });
  try {
    const address = server.address();
    const port = typeof address === "object" ? address?.port : undefined;
    const source = await new Promise<IncomingMessage>((resolve) => {
      get({ host: "127.0.0.1", port }, resolve);
    });
    const kept: Uint8Array[] = [];
    for await (const chunk of streamS3NodeBody(source)) {
      kept.push(chunk);
    }
    expect(Buffer.concat(kept).equals(file)).toBe(true);
  } finally {
    server.close();
  }
});

test("other work runs while a file that is already there is read", async () => {
  const part = Buffer.alloc(1024 * 1024);
  const reader = streamS3NodeBody(
    Readable.from([part, part, part, part]),
  ).getReader();
  let turns = 0;
  let reading = true;
  const count = (): void => {
    if (reading) {
      turns++;
      setImmediate(count);
    }
  };
  setImmediate(count);
  while (!(await reader.read()).done) {
    // Read to the end.
  }
  reading = false;
  expect(turns).toBeGreaterThanOrEqual(3);
});
