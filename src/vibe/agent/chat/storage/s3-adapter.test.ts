import { expect, mock, test } from "bun:test";

test("attachment namespace listing bounds each page and follows continuation tokens", async () => {
  const requests: {
    maxKeys: string | null;
    delimiter: string | null;
    token: string | null;
  }[] = [];
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      const params = new URL(request.url).searchParams;
      const token = params.get("continuation-token");
      requests.push({
        maxKeys: params.get("max-keys"),
        delimiter: params.get("delimiter"),
        token,
      });
      const continuation =
        token === null
          ? "<IsTruncated>true</IsTruncated><NextContinuationToken>next-page</NextContinuationToken>"
          : "<IsTruncated>false</IsTruncated>";
      const thread = token === null ? "first" : "second";
      return new Response(
        `<ListBucketResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/">${continuation}<CommonPrefixes><Prefix>chat-attachments/${thread}/</Prefix></CommonPrefixes></ListBucketResult>`,
        { headers: { "Content-Type": "application/xml" } },
      );
    },
  });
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
  try {
    const { S3StorageAdapter } = await import("./s3-adapter");
    const adapter = new S3StorageAdapter();
    await expect(adapter.listThreadIds()).resolves.toEqual(["first", "second"]);
    expect(requests).toEqual([
      { maxKeys: "25", delimiter: "/", token: null },
      { maxKeys: "25", delimiter: "/", token: "next-page" },
    ]);
  } finally {
    await server.stop(true);
  }
});

test("URL cache listing skips expired S3 metadata before fetching it", async () => {
  const cutoff = new Date("2026-11-30T14:00:00.100Z");
  const metadataRequests: string[] = [];
  const fresh = "2026-11-30T14:01:00Z";
  const boundary = "2026-11-30T14:00:00.400Z";
  const expired = "2026-11-30T13:59:00Z";
  const fileIdPrefix = "00000000-0000-";
  const prefix = `chat-attachments/url-fetch-cache/.metadata/${fileIdPrefix}`;
  const listedPrefixes: (string | null)[] = [];
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      const url = new URL(request.url);
      if (url.searchParams.has("list-type")) {
        listedPrefixes.push(url.searchParams.get("prefix"));
        const contents = [
          `<Contents><Key>${prefix}old.json</Key><LastModified>${expired}</LastModified></Contents>`,
          `<Contents><Key>${prefix}new.json</Key><LastModified>${fresh}</LastModified></Contents>`,
          `<Contents><Key>${prefix}boundary.json</Key><LastModified>2026-11-30T14:00:00Z</LastModified></Contents>`,
          `<Contents><Key>${prefix}no-timestamp.json</Key></Contents>`,
        ].join("");
        return new Response(
          `<ListBucketResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><IsTruncated>false</IsTruncated>${contents}</ListBucketResult>`,
          { headers: { "Content-Type": "application/xml" } },
        );
      }
      const id =
        url.pathname
          .split("/")
          .at(-1)
          ?.slice(fileIdPrefix.length)
          .replace(/\.json$/, "") ?? "";
      metadataRequests.push(id);
      return Response.json({
        id,
        filename: `${id}.md`,
        originalFilename: "cache-entry.md",
        mimeType: "text/markdown",
        size: 16,
        threadId: "url-fetch-cache",
        uploadedAt: id === "new" ? fresh : id === "boundary" ? boundary : expired,
      });
    },
  });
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
  try {
    const { S3StorageAdapter } = await import("./s3-adapter");
    const adapter = new S3StorageAdapter();
    const files = await adapter.listFilesByThread("url-fetch-cache", {
      uploadedAfter: cutoff,
      fileIdPrefix,
    });
    expect(listedPrefixes).toEqual([prefix]);
    expect(files.map(({ id }) => id)).toEqual(["new", "boundary"]);
    expect(metadataRequests).toEqual(["new", "boundary", "no-timestamp"]);
  } finally {
    await server.stop(true);
  }
});

test("readFileBytes returns raw bytes and metadata with a single metadata read", async () => {
  const fileBytes = new Uint8Array([0, 1, 2, 250, 251, 252, 253, 254, 255]);
  const paths: string[] = [];
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      const { pathname } = new URL(request.url);
      paths.push(pathname);
      if (pathname.endsWith("/.metadata/file-1.json")) {
        return Response.json({
          id: "file-1",
          filename: "file-1.mp4",
          originalFilename: "clip.mp4",
          mimeType: "video/mp4",
          size: fileBytes.byteLength,
          threadId: "thread-1",
          uploadedAt: "2026-11-25T13:30:39.000Z",
        });
      }
      if (pathname.endsWith("/thread-1/file-1.mp4")) {
        return new Response(fileBytes, {
          headers: { "Content-Type": "video/mp4" },
        });
      }
      if (pathname.endsWith("/.metadata/unreadable.json")) {
        return new Response(
          "<Error><Code>AccessDenied</Code><Message>denied</Message></Error>",
          {
            status: 403,
            headers: { "Content-Type": "application/xml" },
          },
        );
      }
      return new Response(
        `<Error><Code>NoSuchKey</Code><Message>missing</Message></Error>`,
        { status: 404, headers: { "Content-Type": "application/xml" } },
      );
    },
  });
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
  try {
    const { S3StorageAdapter } = await import("./s3-adapter");
    const adapter = new S3StorageAdapter();
    const file = await adapter.readFileBytes("file-1", "thread-1");
    expect(file?.metadata.mimeType).toBe("video/mp4");
    expect(file ? [...file.bytes] : null).toEqual([...fileBytes]);
    expect(
      paths.filter((p) => p.includes("/.metadata/")).length,
    ).toBe(1);
    await expect(
      adapter.readFileAsBase64("file-1", "thread-1"),
    ).resolves.toBe(Buffer.from(fileBytes).toString("base64"));
    await expect(
      adapter.readFileBytes("missing", "thread-1"),
    ).resolves.toBeNull();
    await expect(
      adapter.getFileMetadata("missing", "thread-1", { strict: true }),
    ).resolves.toBeNull();
    await expect(
      adapter.getFileMetadata("unreadable", "thread-1", { strict: true }),
    ).rejects.toHaveProperty("name", "AccessDenied");
    await expect(
      adapter.getFileMetadata("unreadable", "thread-1"),
    ).resolves.toBeNull();
  } finally {
    await server.stop(true);
  }
});

test("HTTP media reads send a ranged GetObject and use HeadObject for bodyless responses", async () => {
  const fileBytes = new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  const requests: { method: string; range: string | null }[] = [];
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      const range = request.headers.get("Range");
      requests.push({ method: request.method, range });
      if (request.method === "HEAD") {
        return new Response(null, {
          headers: { "Content-Length": String(fileBytes.length) },
        });
      }
      if (range === "bytes=4-8") {
        return new Response(fileBytes.subarray(4), {
          status: 206,
          headers: {
            "Content-Range": "bytes 4-8/9",
            "Content-Length": "5",
          },
        });
      }
      return new Response(fileBytes, {
        headers: { "Content-Length": String(fileBytes.length) },
      });
    },
  });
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
  try {
    const { serveStoredFile } = await import("./file-response");
    const source = {
      threadId: "thread-1",
      filename: "file-1.mp4",
      contentType: "video/mp4",
    };
    const url = "http://localhost/video";
    const rangeResponse = await serveStoredFile(
      source,
      new Request(url, { headers: { Range: "bytes=4-" } }),
      {},
    );
    expect(rangeResponse?.status).toBe(206);
    expect(rangeResponse?.headers.get("Content-Length")).toBe("5");
    expect(rangeResponse?.headers.get("Content-Range")).toBe("bytes 4-8/9");
    expect(await rangeResponse?.bytes()).toEqual(fileBytes.subarray(4));

    const head = await serveStoredFile(source, new Request(url, { method: "HEAD" }), {});
    expect(head?.headers.get("Content-Length")).toBe("9");
    expect(head?.body).toBeNull();
    const unsatisfiable = await serveStoredFile(
      source,
      new Request(url, { headers: { Range: "bytes=9-" } }),
      {},
    );
    expect(unsatisfiable?.status).toBe(416);
    expect(unsatisfiable?.headers.get("Content-Range")).toBe("bytes */9");
    expect(unsatisfiable?.body).toBeNull();

    expect(requests).toEqual([
      { method: "HEAD", range: null },
      { method: "GET", range: "bytes=4-8" },
      { method: "HEAD", range: null },
      { method: "HEAD", range: null },
    ]);
  } finally {
    await server.stop(true);
  }
});

test("purge deletes remove every version and delete marker of the exact key", async () => {
  const deletes: { key: string; versionId: string | null }[] = [];
  const batches: string[] = [];
  const fileKey = "chat-attachments/thread-a/file-1.png";
  let versionDeleteFails = false;
  let listingNeverCompletes = false;
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    async fetch(request) {
      const url = new URL(request.url);
      const key = decodeURIComponent(
        url.pathname.replace(/^\/fixture-media\//, ""),
      );
      if (request.method === "DELETE") {
        deletes.push({ key, versionId: url.searchParams.get("versionId") });
        return new Response(null, { status: 204 });
      }
      if (request.method === "POST") {
        batches.push(await request.text());
        const error = versionDeleteFails
          ? `<Error><Key>${fileKey}</Key><VersionId>v-old</VersionId><Code>AccessDenied</Code></Error>`
          : "";
        return new Response(
          `<DeleteResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/">${error}</DeleteResult>`,
          { headers: { "Content-Type": "application/xml" } },
        );
      }
      const prefix = url.searchParams.get("prefix") ?? "";
      // The file has an old version and a delete marker (a plain delete on a
      // versioned bucket); the metadata key was never versioned.
      const entries =
        prefix === fileKey
          ? `<Version><Key>${fileKey}</Key><VersionId>v-old</VersionId><IsLatest>false</IsLatest></Version><Version><Key>${fileKey}.bak</Key><VersionId>v-other</VersionId><IsLatest>true</IsLatest></Version><DeleteMarker><Key>${fileKey}</Key><VersionId>dm-1</VersionId><IsLatest>true</IsLatest></DeleteMarker>`
          : "";
      const truncated = listingNeverCompletes
        ? `<IsTruncated>true</IsTruncated><NextKeyMarker>${fileKey}</NextKeyMarker><NextVersionIdMarker>dm-1</NextVersionIdMarker>`
        : "<IsTruncated>false</IsTruncated>";
      return new Response(
        `<ListVersionsResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><Name>fixture-media</Name><Prefix>${prefix}</Prefix>${truncated}${entries}</ListVersionsResult>`,
        { headers: { "Content-Type": "application/xml" } },
      );
    },
  });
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
  try {
    const { S3StorageAdapter } = await import("./s3-adapter");
    const adapter = new S3StorageAdapter();
    const file = {
      id: "file-1",
      threadId: "thread-a",
      filename: "file-1.png",
      originalFilename: "x.png",
      mimeType: "image/png",
      size: 1,
      uploadedAt: new Date("2026-01-01T00:00:00Z"),
    };
    await adapter.deleteFileContent(file);
    await adapter.deleteFileMetadata(file);
    expect(deletes).toEqual([
      // Nothing listed: one plain (idempotent) delete.
      {
        key: "chat-attachments/thread-a/.metadata/file-1.json",
        versionId: null,
      },
    ]);
    expect(batches).toHaveLength(1);
    expect(batches[0]).toContain(`<Key>${fileKey}</Key><VersionId>v-old</VersionId>`);
    expect(batches[0]).toContain(`<Key>${fileKey}</Key><VersionId>dm-1</VersionId>`);
    expect(batches[0]).not.toContain("v-other");

    versionDeleteFails = true;
    await expect(adapter.deleteFileContent(file)).rejects.toThrow(
      /S3 DeleteObjects failed \(\d+ ms for operation, \d+ ms total, list pages attempted: 1, version entries read: 2, versions confirmed deleted: 0\).*AccessDenied/,
    );
    expect(batches).toHaveLength(2);

    listingNeverCompletes = true;
    await expect(adapter.deleteFileContent(file)).rejects.toThrow(
      /S3 ListObjectVersions failed \(\d+ ms for operation, \d+ ms total, list pages attempted: 10, version entries read: 20, versions confirmed deleted: 0\).*purge page limit/,
    );
    expect(batches).toHaveLength(2);
  } finally {
    await server.stop(true);
  }
});
