import "server-only";

import { join } from "node:path";
import { Worker } from "node:worker_threads";

import { z } from "zod";

import { getSrcDir } from "@/env/paths";

const payloadSchema = z.object({
  data: z.string(),
  v4Ranges: z.number(),
  v6Ranges: z.number(),
});

export function prepareGeoRelease(
  kind: "country" | "hosting-asn" | "full-asn",
  csvGz: Buffer,
): Promise<z.infer<typeof payloadSchema>> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(
      join(getSrcDir(), "leads/geo/update/release-payload.worker.ts"),
      { workerData: { kind, csvGz }, env: {} },
    );
    worker.once("message", (value: z.infer<typeof payloadSchema> | string) => {
      if (typeof value === "string") {
        reject(new Error(value));
        return;
      }
      const parsed = payloadSchema.safeParse(value);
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
