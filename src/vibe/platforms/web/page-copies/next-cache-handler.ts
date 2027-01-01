import type {
  CacheHandler,
  CacheHandlerValue,
} from "next/dist/server/lib/incremental-cache";
import * as fileSystemCache from "next/dist/server/lib/incremental-cache/file-system-cache.js";

import { TEMP_DIR } from "../../../working-paths";
import { isAppPage, PageCopies } from "./page-copies";

const MAX_BYTES = 768 * 1024 * 1024;
const MAX_RENEWALS = 2;

declare global {
  var __vibePageCopies: PageCopies | undefined;
  /** Set by `src/instrumentation.ts`: Next loads this file outside the app's bundle and logger. */
  var __vibePageCopyFailed: ((error: Error) => void) | undefined;
}

// One store per process, also when Next loads this file twice.
const copies = (globalThis.__vibePageCopies ??= new PageCopies({
  root: `${TEMP_DIR}/page-copies`,
  maxBytes: MAX_BYTES,
  maxRenewals: MAX_RENEWALS,
  onWriteFailed: (error): void => globalThis.__vibePageCopyFailed?.(error),
}));

/** Next's own cache, with the finished pages on disk in place of its memory. */
export default class NextCacheHandler extends fileSystemCache.default {
  override async get(
    ...[key, ctx]: Parameters<CacheHandler["get"]>
  ): Promise<CacheHandlerValue | null> {
    const copy = isAppPage(ctx) ? await copies.get(key) : null;
    return copy ?? (await super.get(key, ctx));
  }

  override async set(
    ...[key, data, ctx]: Parameters<CacheHandler["set"]>
  ): Promise<void> {
    if (data && isAppPage(data) && "cacheControl" in ctx) {
      await copies.set(key, data, ctx.cacheControl);
      return;
    }
    copies.delete(key);
    await super.set(key, data, ctx);
  }

  override async revalidateTag(
    ...args: Parameters<CacheHandler["revalidateTag"]>
  ): Promise<void> {
    copies.clear();
    await super.revalidateTag(...args);
  }
}
