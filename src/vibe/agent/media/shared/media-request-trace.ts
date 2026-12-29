/**
 * The provider request that was open when an image, video or music call ended
 * in an exception. "ECONNRESET" alone does not say whether the provider ever
 * answered: a paid job that ran on and a request that never arrived looked the
 * same (prod 2026-12-24 7EZHGjVS). Every media provider sends through
 * `trace.fetch` and adds `trace.receipt()` to its "Request failed" row.
 */

import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

import { reportRunProgress } from "../../../core/run-liveness";
import { reportInFlightProgress } from "../../../platforms/web/in-flight-requests";
import { isRetryablePollStatus } from "./media-job-poll";
import { extractHeaderRequestId } from "./provider-job-id";

export type MediaProviderAnswer = {
  state: "running" | "temporary-error" | "unknown" | "terminal";
  httpStatus: number;
  providerStatus: string | null;
};

declare global {
  var __vibeMediaProviderAnswer:
    | AsyncLocalStorage<(answer: MediaProviderAnswer) => void>
    | undefined;
}

function answerScope(): AsyncLocalStorage<
  (answer: MediaProviderAnswer) => void
> {
  return (globalThis.__vibeMediaProviderAnswer ??= new AsyncLocalStorage());
}

export function observeMediaProviderAnswers<T>(
  receive: (answer: MediaProviderAnswer) => void,
  work: () => T,
): T {
  return answerScope().run(receive, work);
}

export function recordMediaProviderAnswer(
  response: Response,
  status?: string | null,
): void {
  reportRunProgress();
  reportInFlightProgress();
  const providerStatus = status?.match(/^[a-z0-9_-]{1,48}$/i)?.[0] ?? null;
  const normalized = providerStatus?.toLowerCase() ?? "";
  const state =
    /^(?:running|queued|pending|processing|generating|in[_-]?progress|starting|in[_-]?queue|submitted)$/.test(
      normalized,
    )
      ? "running"
      : /^(?:completed|success|succeeded|failed|error|expired|cancelled|canceled)$/.test(
            normalized,
          )
        ? "terminal"
        : isRetryablePollStatus(response.status)
          ? "temporary-error"
          : "unknown";
  answerScope().getStore()?.({
    state,
    httpStatus: response.status,
    providerStatus,
  });
}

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
      recordMediaProviderAnswer(response);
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
