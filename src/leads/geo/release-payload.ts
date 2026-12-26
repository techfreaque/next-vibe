import "server-only";

import { join } from "node:path";
import { Worker } from "node:worker_threads";

import { z } from "zod";

import { getSrcDir } from "@/env/paths";

import type { NetworkRanges } from "./asn/network";
import type { NetworkFeedSource } from "./asn/network-feeds";

const payloadSchema = z.object({
  data: z.string(),
  v4Ranges: z.number(),
  v6Ranges: z.number(),
});

const rangeStarts = z.object({
  v4Starts: z.instanceof(Uint32Array),
  v6Hi: z.instanceof(Uint32Array),
  v6Lo: z.instanceof(Uint32Array),
});

const countryTable = rangeStarts.extend({
  codes: z.array(z.string()),
  v4Codes: z.instanceof(Uint8Array),
  v6Codes: z.instanceof(Uint8Array),
});

const asnTable = rangeStarts.extend({
  v4Asns: z.instanceof(Uint32Array),
  v6Asns: z.instanceof(Uint32Array),
  // The decoder validates the catalog entries before transferring the Map.
  organizations: z.instanceof(Map<number, string>).optional(),
});

const networkPayload = z.object({
  rows: z.number(),
  snapshot: payloadSchema.extend({ version: z.string() }).nullable(),
});

const networkFeed = z.object({
  kind: z.enum(["hosting", "vpn", "proxy", "tor", "relay"]),
  operator: z.string().nullable(),
  // The worker has already parsed and validated the stored range pairs.
  ranges: z.object({
    v4: z.custom<NetworkRanges["v4"]>(Array.isArray),
    v6: z.custom<NetworkRanges["v6"]>(Array.isArray),
  }),
});

type ReleaseRequest =
  | { kind: "country" | "hosting-asn" | "full-asn"; csvGz: Buffer }
  | { kind: "decode-country" | "decode-asn"; data: string }
  | {
      kind: "prepare-network" | "decode-network";
      source: NetworkFeedSource["id"];
      data: string;
    };

export function prepareGeoRelease(
  kind: "country" | "hosting-asn" | "full-asn",
  csvGz: Buffer,
): Promise<z.infer<typeof payloadSchema>> {
  return runReleaseWorker({ kind, csvGz }, payloadSchema);
}

export function readGeoRelease(
  data: string,
): Promise<z.infer<typeof countryTable> | null> {
  return runReleaseWorker(
    { kind: "decode-country", data },
    countryTable.nullable(),
  );
}

export function readAsnRelease(
  data: string,
): Promise<z.infer<typeof asnTable> | null> {
  return runReleaseWorker({ kind: "decode-asn", data }, asnTable.nullable());
}

export function prepareNetworkFeed(
  source: NetworkFeedSource["id"],
  data: string,
): Promise<z.infer<typeof networkPayload>> {
  return runReleaseWorker(
    { kind: "prepare-network", source, data },
    networkPayload,
  );
}

export function readNetworkFeed(
  source: NetworkFeedSource["id"],
  data: string,
): Promise<z.infer<typeof networkFeed> | null> {
  return runReleaseWorker(
    { kind: "decode-network", source, data },
    networkFeed.nullable(),
  );
}

function runReleaseWorker<T>(
  request: ReleaseRequest,
  schema: z.ZodType<T>,
): Promise<T> {
  // workerData is cloned on this thread before the worker starts: a feed or
  // release of tens of MB held the serving loop for half a second (prod
  // 2026-12-24 07:18 jXGxnPbInJd19TRv). Its bytes move instead.
  const { payload, ...head } =
    "csvGz" in request
      ? { kind: request.kind, payload: new Uint8Array(request.csvGz) }
      : { ...request, payload: new TextEncoder().encode(request.data) };
  const message =
    "source" in head
      ? { kind: head.kind, source: head.source, payload }
      : { kind: head.kind, payload };
  return new Promise((resolve, reject) => {
    const worker = new Worker(
      join(getSrcDir(), "leads/geo/release-payload.worker.ts"),
      { workerData: message, transferList: [payload.buffer], env: {} },
    );
    worker.once("message", (value: T | string) => {
      if (typeof value === "string") {
        reject(new Error(value));
        return;
      }
      const parsed = schema.safeParse(value);
      if (parsed.success) {
        resolve(parsed.data);
      } else {
        reject(parsed.error);
      }
    });
    worker.once("error", reject);
    worker.once("exit", (code) =>
      reject(new Error(`Geo release worker exited with code ${code}`)),
    );
  });
}
