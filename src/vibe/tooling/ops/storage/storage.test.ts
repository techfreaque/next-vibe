import { PGlite } from "@electric-sql/pglite";
import { expect, it } from "bun:test";
import { z } from "zod";

import { readMinioVersionedPayload } from "./minio";
import { postgresDatabaseFilesQuery } from "./query";

const httpDate = "Sun, 20 Dec 2026 14:01:00 GMT";
const usagePath = "/minio/metrics/v3/cluster/usage";
const storeMetrics = `
minio_cluster_usage_objects_total_bytes 8.6e+05
minio_cluster_usage_objects_since_last_update_seconds 60
minio_cluster_usage_objects_versions_count 42
`;
const chatMetrics = `
minio_cluster_usage_buckets_total_bytes{bucket="fixture"} 0
minio_cluster_usage_buckets_total_bytes{bucket="other"} 5000
minio_cluster_usage_buckets_since_last_update_seconds 6e+10
`;

it("reads one aggregate from a disposable PostgreSQL fixture", async () => {
  const fixture = new PGlite();
  try {
    await fixture.exec("BEGIN READ ONLY; SET LOCAL statement_timeout = '2s';");
    const result = await fixture.query<{
      in_recovery: boolean;
      bytes: string;
      observed_at: string;
    }>(postgresDatabaseFilesQuery);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]?.in_recovery).toBe(false);
    expect(Number(result.rows[0]?.bytes)).toBeGreaterThan(0);
    expect(result.rows[0]?.observed_at).toMatch(/Z$/u);
  } finally {
    await fixture.close();
  }
});

it("prints independent source observations on the CLI and preserves measured zero", async () => {
  const requests: string[] = [];
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      const path = new URL(request.url).pathname;
      requests.push(path);
      if (request.headers.get("authorization") !== "Bearer fixture-token") {
        return new Response(null, { status: 401 });
      }
      return path === usagePath
        ? new Response(storeMetrics + chatMetrics, {
            headers: { Date: httpDate },
          })
        : new Response(null, { status: 404 });
    },
  });
  try {
    const child = Bun.spawn(
      [
        process.execPath,
        "--no-env-file",
        new URL("./cli.ts", import.meta.url).pathname,
        "replica",
      ],
      {
        env: {
          PLATFORM_STORAGE_MINIO_ORIGIN: server.url.origin,
          PLATFORM_STORAGE_MINIO_BEARER: "fixture-token",
          PLATFORM_STORAGE_CHAT_BUCKET: "fixture",
        },
        stdout: "pipe",
        stderr: "pipe",
      },
    );
    const output = z
      .json()
      .parse(JSON.parse(await new Response(child.stdout).text()));
    expect(await child.exited).toBe(0);
    expect(requests).toEqual([usagePath]);
    const expected = {
      copy: "replica",
      postgresDatabaseFiles: null,
      objectStoreCurrentPayload: null,
      objectStoreVersionedPayload: {
        bytes: 860_000,
        observedAt: "2026-12-20T14:00:00.000Z",
      },
      chatS3CurrentPayload: null,
      chatS3VersionedPayload: {
        bytes: 0,
        observedAt: "2026-12-20T14:00:00.000Z",
      },
      sourceErrors: {
        postgresDatabaseFiles: "source_not_configured",
        objectStoreCurrentPayload: "current_only_byte_counter_unavailable",
        objectStoreVersionedPayload: null,
        chatS3CurrentPayload: "current_only_byte_counter_unavailable",
        chatS3VersionedPayload: null,
      },
    };
    expect(output).toEqual(expected);
  } finally {
    await server.stop(true);
  }
});

it("keeps missing, ambiguous or unsafe aggregates unavailable and caps the response", async () => {
  let payload = "";
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: () => new Response(payload, { headers: { Date: httpDate } }),
  });
  try {
    for (const invalid of [
      "minio_cluster_usage_objects_versions_count 42",
      storeMetrics + storeMetrics,
      storeMetrics.replace("8.6e+05", "9007199254740992"),
      storeMetrics.replace("8.6e+05", "0.5"),
    ]) {
      payload = invalid;
      expect(await readMinioVersionedPayload(server.url, undefined)).toEqual({
        store: null,
        chat: null,
        error: null,
      });
    }
    payload = storeMetrics + chatMetrics.replace("6e+10", "60");
    const reading = { bytes: 860_000, observedAt: "2026-12-20T14:00:00.000Z" };
    expect(
      await readMinioVersionedPayload(server.url, undefined, "fixture"),
    ).toEqual({
      store: reading,
      chat: { ...reading, bytes: 0 },
      error: null,
    });
    expect(
      await readMinioVersionedPayload(server.url, undefined, "missing"),
    ).toEqual({
      store: reading,
      chat: null,
      error: null,
    });
    payload = storeMetrics + chatMetrics.replace("6e+10", "3600");
    expect(
      await readMinioVersionedPayload(server.url, undefined, "fixture"),
    ).toEqual({
      store: reading,
      chat: null,
      error: null,
    });
    payload = " ".repeat(256 * 1024 + 1);
    expect(await readMinioVersionedPayload(server.url, undefined)).toEqual({
      store: null,
      chat: null,
      error: "metrics_response_too_large",
    });
  } finally {
    await server.stop(true);
  }
});
