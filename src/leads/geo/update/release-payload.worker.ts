import { parentPort, workerData } from "node:worker_threads";
import { gunzipSync, gzipSync } from "node:zlib";

import { z } from "zod";

import { buildAsnTable, encodeAsnTable } from "../asn/compact";
import { buildGeoTable, encodeGeoTable } from "../compact";

async function prepare(): Promise<
  | {
      data: string;
      v4Ranges: number;
      v6Ranges: number;
    }
  | string
> {
  const { kind, csvGz } = z
    .object({
      kind: z.enum(["country", "hosting-asn", "full-asn"]),
      csvGz: z.instanceof(Uint8Array),
    })
    .parse(workerData);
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

async function sendPayload(): Promise<void> {
  const result = await prepare().catch((error: Error) => error.message);
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
  parentPort?.postMessage(result);
}

void sendPayload();
