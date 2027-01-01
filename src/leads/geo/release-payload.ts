import "server-only";

import { join } from "node:path";
import { Worker } from "node:worker_threads";

import { z } from "zod";

import { getSrcDir } from "@/env/paths";

import type { NetworkRanges } from "./asn/network";
import type { NetworkFeedSource } from "./asn/network-feeds";
import { releaseWorkerInput } from "./release-worker-input";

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
  asns: z.instanceof(Set<number>).optional(),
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

async function runReleaseWorker<T>(
  request: ReleaseRequest,
  schema: z.ZodType<T>,
): Promise<T> {
  // Transfer ownership of the pieces so creating the worker does not clone
  // the release. The worker combines them for the existing decoders.
  const payload = await releaseWorkerInput(
    "csvGz" in request ? request.csvGz : request.data,
  );
  const message =
    "source" in request
      ? { kind: request.kind, source: request.source, payload }
      : { kind: request.kind, payload };
  return new Promise((resolve, reject) => {
    const worker = new Worker(
      join(getSrcDir(), "leads/geo/release-payload.worker.ts"),
      {
        workerData: message,
        transferList: payload.map(({ buffer }) => buffer),
        env: {},
      },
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
