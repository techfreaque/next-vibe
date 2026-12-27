/**
 * The provider request that was open when an image, video or music call ended
 * in an exception. "ECONNRESET" alone does not say whether the provider ever
 * answered: a paid job that ran on and a request that never arrived looked the
 * same (prod 2026-12-24 7EZHGjVS). Every media provider sends through
 * `trace.fetch` and adds `trace.receipt()` to its "Request failed" row.
 */

import "server-only";

import { extractHeaderRequestId } from "./provider-job-id";

export interface MediaRequestReceipt {
  readonly openRequest?: {
    /** "during-body": the headers were there, the answer was not complete. */
    readonly phase: "before-headers" | "during-body";
    readonly elapsedMs: number;
    /** Which request of this generation: submit, polls and downloads count. */
    readonly attempt: number;
    readonly startedAt: string;
    readonly method: string;
    readonly host: string | null;
    readonly httpStatus: number | null;
    readonly providerJobId: string | null;
  };
}

function requestUrl(input: string | URL | Request): string {
  return typeof input === "string"
    ? input
    : input instanceof URL
      ? input.href
      : input.url;
}

interface OpenRequest {
  attempt: number;
  startedAt: string;
  startedAtMs: number;
  method: string;
  host: string | null;
  httpStatus: number | null;
  providerJobId: string | null;
}

export class MediaRequestTrace {
  private count = 0;
  private open: OpenRequest | undefined;

  readonly fetch: typeof globalThis.fetch;

  constructor(fetchImpl: typeof globalThis.fetch) {
    const traced = async (
      input: string | URL | Request,
      init?: RequestInit,
    ): Promise<Response> => {
      this.count += 1;
      const url = requestUrl(input);
      const open: OpenRequest = {
        attempt: this.count,
        startedAt: new Date().toISOString(),
        startedAtMs: performance.now(),
        method: init?.method ?? "GET",
        host: URL.canParse(url) ? new URL(url).host : null,
        httpStatus: null,
        providerJobId: null,
      };
      this.open = open;
      const response = await fetchImpl(input, init);
      open.httpStatus = response.status;
      open.providerJobId = extractHeaderRequestId(response.headers) ?? null;
      return response;
    };
    this.fetch = Object.assign(traced, { preconnect: fetchImpl.preconnect });
  }

  /** Fields for the "Request failed" row; empty when nothing was sent. */
  receipt(): MediaRequestReceipt {
    if (!this.open) {
      return {};
    }
    const { startedAtMs, httpStatus, ...open } = this.open;
    return {
      openRequest: {
        ...open,
        phase: httpStatus === null ? "before-headers" : "during-body",
        elapsedMs: Math.round(performance.now() - startedAtMs),
        httpStatus,
      },
    };
  }
}
