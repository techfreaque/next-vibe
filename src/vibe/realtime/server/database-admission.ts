import http from "node:http";
import { setTimeout } from "node:timers/promises";

import { REQUEST_ID_HEADER_NAME } from "@/env/constants";

import { proxyTimingHeader } from "../core/proxy-timing";

let ready = new AbortController();
let started: Promise<void> | undefined;
interface ReadinessProbe {
  state: string;
  detail?: string;
  sampleAt?: string;
}

export interface DatabaseAdmission {
  signal: AbortSignal;
  probe: ReadinessProbe;
}

const unknownProbe: ReadinessProbe = { state: "v1-unknown" };
const databaseUnavailableProbe: ReadinessProbe = { state: "v1-db-unavailable" };
let lastProbe = unknownProbe;

const failureStates = new Set([
  "v1-db-unavailable",
  "v1-renderer-unavailable",
  "v1-renderer-cpu-steal",
  "v1-renderer-not-listening",
  "v1-unknown",
]);

async function sample(): Promise<void> {
  // The companion shares this container's credentials and network namespace.
  // One local HTTP check per process, regardless of the number of open reads.
  const result = await new Promise<ReadinessProbe>((resolve) => {
    const req = http.get(
      "http://127.0.0.1:3099/_ha/ready",
      { method: "HEAD" },
      (res) => {
        res.resume();
        const state = res.headers["x-ha-readiness"];
        if (res.statusCode === 200 && state === "v1-ready") {
          resolve({ state });
          return;
        }
        if (
          res.statusCode !== 503 ||
          typeof state !== "string" ||
          !failureStates.has(state)
        ) {
          resolve(unknownProbe);
          return;
        }
        const detail = res.headers["x-ha-readiness-detail"];
        const sampleAt = res.headers["x-ha-readiness-sample-at"];
        resolve({
          state,
          detail:
            typeof detail === "string" && /^[a-zA-Z0-9_-]{1,48}$/.test(detail)
              ? detail
              : undefined,
          ...(typeof sampleAt === "string" &&
            /^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z$/.test(
              sampleAt,
            ) && { sampleAt }),
        });
      },
    );
    const deadline = globalThis.setTimeout(() => {
      resolve(unknownProbe);
      req.destroy();
    }, 400);
    req.once("close", () => {
      clearTimeout(deadline);
      resolve(unknownProbe);
    });
    req.once("error", () => resolve(unknownProbe));
  });
  lastProbe = result;
  if (result.state === databaseUnavailableProbe.state) {
    ready.abort();
  } else if (ready.signal.aborted) {
    ready = new AbortController();
  }
  void setTimeout(500, undefined, { ref: false }).then(sample);
}

export async function databaseAdmission(
  requireReady = false,
): Promise<DatabaseAdmission> {
  started ??= sample();
  await started;
  return {
    signal:
      requireReady && lastProbe.state !== "v1-ready"
        ? AbortSignal.abort()
        : ready.signal,
    probe: lastProbe,
  };
}

export function admissionUnavailable(
  requestId: string,
  probe = databaseUnavailableProbe,
): Response {
  const dbFailure = probe.state === databaseUnavailableProbe.state;
  return new Response(
    dbFailure ? "Database unavailable" : "Readiness unavailable",
    {
      status: 503,
      headers: {
        "cache-control": "no-store",
        "retry-after": "1",
        "x-ha-readiness": probe.state,
        ...(probe.detail && { "x-ha-readiness-detail": probe.detail }),
        ...(probe.sampleAt && { "x-ha-readiness-sample-at": probe.sampleAt }),
        [REQUEST_ID_HEADER_NAME]: requestId,
        ...(dbFailure && {
          "server-timing": proxyTimingHeader("database-unavailable"),
        }),
      },
    },
  );
}
