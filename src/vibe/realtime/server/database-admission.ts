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

const unknownProbe = (
  detail: "companion-unreachable" | "companion-unreadable" | "companion-silent",
): ReadinessProbe => ({ state: "v1-unknown", detail });
const databaseUnavailableProbe: ReadinessProbe = { state: "v1-db-unavailable" };
let lastProbe: ReadinessProbe = { state: "v1-unknown" };

/**
 * The companion has this long, counted in steps the process really ran. While
 * the host takes the CPU away, one late timer would otherwise end the wait
 * before the answer that already arrived is read (1TiJWswhQEDKFe4X).
 */
const PROBE_STEPS = 4;
const PROBE_STEP_MS = 100;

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
          resolve(unknownProbe("companion-unreadable"));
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
    let deadline: ReturnType<typeof globalThis.setTimeout>;
    const wait = (steps: number): void => {
      deadline = globalThis.setTimeout(() => {
        if (steps > 1) {
          wait(steps - 1);
          return;
        }
        resolve(unknownProbe("companion-silent"));
        req.destroy();
      }, PROBE_STEP_MS);
    };
    wait(PROBE_STEPS);
    const failed = (): void => {
      clearTimeout(deadline);
      resolve(unknownProbe("companion-unreachable"));
    };
    req.once("close", failed);
    req.once("error", failed);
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
