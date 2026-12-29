/**
 * One answer for everybody who asks the same within a minute. Only for figures
 * that are the same for every viewer: the platform's own numbers.
 */

import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

import type { CountryLanguage } from "../../core/i18n/core/config";
import type { ResponseType } from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";

const KEPT_MS = 60_000;

interface OldestRead {
  at: number | null;
}

declare global {
  // Shared by every bundled copy of this module in the process.
  var __vibeOldestRead: AsyncLocalStorage<OldestRead> | undefined;
}

function oldestRead(): AsyncLocalStorage<OldestRead> {
  globalThis.__vibeOldestRead ??= new AsyncLocalStorage();
  return globalThis.__vibeOldestRead;
}

/** Runs `fn` and says from when its oldest shared answer is, if it used one. */
export async function withReadTime<T>(
  fn: () => Promise<T>,
): Promise<{ value: T; readAt: Date | null }> {
  const oldest: OldestRead = { at: null };
  const value = await oldestRead().run(oldest, fn);
  return { value, readAt: oldest.at === null ? null : new Date(oldest.at) };
}

/**
 * `load`, asked once per key: callers that arrive while it runs share the run,
 * later ones its answer for one minute. A failure is not kept.
 */
export function sharedRead<TInput, TData>(
  keyOf: (input: TInput) => string,
  load: (input: TInput) => Promise<ResponseType<TData>>,
): (input: TInput) => Promise<ResponseType<TData>> {
  const kept = new Map<
    string,
    { readAt: number; until: number; answer: Promise<ResponseType<TData>> }
  >();
  const start = async (
    key: string,
    input: TInput,
  ): Promise<ResponseType<TData>> => {
    let ok = false;
    try {
      const answer = await load(input);
      ok = answer.success;
      return answer;
    } finally {
      const entry = kept.get(key);
      if (ok && entry) {
        entry.until = Date.now() + KEPT_MS;
      } else {
        kept.delete(key);
      }
    }
  };
  return async (input) => {
    const now = Date.now();
    for (const [key, { until }] of kept) {
      if (until < now) {
        kept.delete(key);
      }
    }
    const key = keyOf(input);
    let entry = kept.get(key);
    if (!entry) {
      entry = {
        readAt: now,
        until: Number.POSITIVE_INFINITY,
        answer: start(key, input),
      };
      kept.set(key, entry);
    }
    const oldest = oldestRead().getStore();
    if (oldest) {
      oldest.at = Math.min(oldest.at ?? now, entry.readAt);
    }
    return await entry.answer;
  };
}

/** `read` of a source whose figures do not depend on who asks. */
export function sharedFigures<
  TProps extends { data: WidgetData; locale: CountryLanguage },
  TData,
>(
  read: (props: TProps) => Promise<ResponseType<TData>>,
): (props: TProps) => Promise<ResponseType<TData>> {
  return sharedRead(
    ({ data, locale }) => `${locale}|${JSON.stringify(data)}`,
    read,
  );
}
