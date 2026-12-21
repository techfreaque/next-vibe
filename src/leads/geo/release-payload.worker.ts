import { parentPort, workerData } from "node:worker_threads";
import { gunzipSync, gzipSync } from "node:zlib";

import { z } from "zod";

import { buildAsnTable, decodeAsnTable, encodeAsnTable } from "./asn/compact";
import { buildGeoTable, decodeGeoTable, encodeGeoTable } from "./compact";

const requestSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.enum(["country", "hosting-asn", "full-asn"]),
    csvGz: z.instanceof(Uint8Array),
  }),
  z.object({ kind: z.literal("decode-country"), data: z.string() }),
  z.object({ kind: z.literal("decode-asn"), data: z.string() }),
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

function send(
  result:
    | Awaited<ReturnType<typeof prepare>>
    | ReturnType<typeof decodeGeoTable>
    | ReturnType<typeof decodeAsnTable>,
  transfer: ArrayBuffer[] = [],
): void {
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
  parentPort?.postMessage(result, transfer);
}

async function sendPayload(): Promise<void> {
  try {
    const request = requestSchema.parse(workerData);
    if ("csvGz" in request) {
      send(await prepare(request.kind, request.csvGz));
      return;
    }
    // Uint8Array slices in the country decoder own their buffers, so all
    // decoded ranges can transfer without copying on the receiving loop.
    const bytes = new Uint8Array(
      gunzipSync(Buffer.from(request.data, "base64")),
    );
    const table =
      request.kind === "decode-country"
        ? decodeGeoTable(bytes)
        : decodeAsnTable(bytes);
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
