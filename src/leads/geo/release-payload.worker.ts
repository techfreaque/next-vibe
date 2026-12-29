import { createHash } from "node:crypto";
import { parentPort, workerData } from "node:worker_threads";
import { gunzipSync, gzipSync } from "node:zlib";

import { z } from "zod";

import { buildAsnTable, decodeAsnTable, encodeAsnTable } from "./asn/compact";
import {
  decodeNetworkFeed,
  encodeNetworkRanges,
  makeNetworkFeed,
  networkFeedPrefixes,
  type NetworkFeedSource,
  networkFeedSources,
} from "./asn/network-feeds";
import { buildGeoTable, decodeGeoTable, encodeGeoTable } from "./compact";

const payload = z.array(z.instanceof(Uint8Array));
const requestSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.enum(["country", "hosting-asn", "full-asn"]),
    payload,
  }),
  z.object({
    kind: z.enum(["decode-country", "decode-asn"]),
    payload,
  }),
  z.object({
    kind: z.enum(["prepare-network", "decode-network"]),
    source: z.string(),
    payload,
  }),
]);

async function prepare(
  kind: "country" | "hosting-asn" | "full-asn",
  csvGz: Uint8Array,
): Promise<
  | {
      data: string;
      v4Ranges: number;
      v6Ranges: number;
    }
  | string
> {
  const csv = gunzipSync(csvGz);
  if (kind === "country") {
    const table = await buildGeoTable(csv);
    return {
      data: gzipSync(encodeGeoTable(table), { level: 9 }).toString("base64"),
      v4Ranges: table.v4Starts.length,
      v6Ranges: table.v6Hi.length,
    };
  }
  const full = kind === "full-asn";
  const table = full
    ? await buildAsnTable(csv, () => true, true)
    : await buildAsnTable(csv);
  if (full && (table.organizations?.size ?? 0) < 10_000) {
    return "Incomplete ASN organization catalog";
  }
  return {
    data: gzipSync(encodeAsnTable(table), { level: 9 }).toString("base64"),
    v4Ranges: table.v4Starts.length,
    v6Ranges: table.v6Hi.length,
  };
}

function compileNetworkFeed(
  source: NetworkFeedSource,
  raw: string,
): {
  rows: number;
  snapshot: {
    version: string;
    data: string;
    v4Ranges: number;
    v6Ranges: number;
  } | null;
} {
  const prefixes = networkFeedPrefixes(source, raw);
  const feed = makeNetworkFeed(source, prefixes);
  if (!feed) {
    return { rows: prefixes.length, snapshot: null };
  }
  const data = gzipSync(encodeNetworkRanges(feed)).toString("base64");
  return {
    rows: prefixes.length,
    snapshot: {
      data,
      version: createHash("sha256").update(data).digest("hex"),
      v4Ranges: feed.ranges.v4.length,
      v6Ranges: feed.ranges.v6.length,
    },
  };
}

function send(
  result:
    | Awaited<ReturnType<typeof prepare>>
    | ReturnType<typeof decodeGeoTable>
    | ReturnType<typeof decodeAsnTable>
    | ReturnType<typeof decodeNetworkFeed>
    | ReturnType<typeof compileNetworkFeed>,
  transfer: ArrayBuffer[] = [],
): void {
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
  parentPort?.postMessage(result, transfer);
}

async function sendPayload(): Promise<void> {
  try {
    const request = requestSchema.parse(workerData);
    const bytes = Buffer.concat(request.payload);
    if (
      request.kind === "country" ||
      request.kind === "hosting-asn" ||
      request.kind === "full-asn"
    ) {
      send(await prepare(request.kind, bytes));
      return;
    }
    const data = new TextDecoder().decode(bytes);
    if ("source" in request) {
      const source = networkFeedSources.find(({ id }) => id === request.source);
      if (!source) {
        send("Unknown IP network feed");
        return;
      }
      send(
        request.kind === "prepare-network"
          ? compileNetworkFeed(source, data)
          : decodeNetworkFeed(
              source,
              gunzipSync(Buffer.from(data, "base64")).toString("utf8"),
            ),
      );
      return;
    }
    // Uint8Array slices in the country decoder own their buffers, so all
    // decoded ranges can transfer without copying on the receiving loop.
    const inflated = new Uint8Array(gunzipSync(Buffer.from(data, "base64")));
    const table =
      request.kind === "decode-country"
        ? decodeGeoTable(inflated)
        : decodeAsnTable(inflated);
    const buffers = table
      ? Object.values(table).flatMap((value): ArrayBuffer[] =>
          ArrayBuffer.isView(value) && value.buffer instanceof ArrayBuffer
            ? [value.buffer]
            : [],
        )
      : [];
    send(table, buffers);
  } catch (error) {
    send(error instanceof Error ? error.message : "Geo release worker failed");
  }
}

void sendPayload();
