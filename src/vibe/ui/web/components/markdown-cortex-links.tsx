"use client";

import { cortexDownloadUrl } from "next-vibe/agent/cortex/_shared/document-download";
import { useFileOpener } from "next-vibe/agent/cortex/_shared/file-opener";
import { useCortexViewerOrigin } from "next-vibe/agent/cortex/_shared/use-viewer-origin";
import { cortexViewerHref } from "next-vibe/agent/cortex/_shared/viewer-link";
import definitions, {
  CORTEX_EXISTS_MAX_PATHS,
  type CortexExistsResponse,
} from "next-vibe/agent/cortex/exists/definition";
import { scopedTranslation } from "next-vibe/agent/cortex/exists/i18n";
import { useTranslation } from "next-vibe/core/i18n/core/client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { ExternalLink, Link } from "next-vibe/ui/components/link";
import {
  useOptionalWidgetLogger,
  useOptionalWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import {
  type Context,
  createContext,
  type JSX,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

type FileResult = CortexExistsResponse["results"][number];

declare global {
  var __vibeCortexOthersMessages: Context<ReadonlySet<string>> | undefined;
  var __vibeCortexMessage: Context<string | undefined> | undefined;
  var __vibeCortexMarkdownResults:
    | Context<ReadonlyMap<string, FileResult> | null>
    | undefined;
}

const CortexResultsContext = (globalThis.__vibeCortexMarkdownResults ??=
  createContext<ReadonlyMap<string, FileResult> | null>(null));

const NO_RESULTS: ReadonlyMap<string, FileResult> = new Map();

const NO_MESSAGES: ReadonlySet<string> = new Set();

const OthersMessagesContext = (globalThis.__vibeCortexOthersMessages ??=
  createContext<ReadonlySet<string>>(NO_MESSAGES));

const MessageContext = (globalThis.__vibeCortexMessage ??= createContext<
  string | undefined
>(undefined));

/**
 * Messages whose files are somebody else's: a reader cannot open them, and a
 * file of the reader's own at the same path is not the one meant.
 */
export function CortexOthersMessages({
  ids = NO_MESSAGES,
  children,
}: {
  ids?: ReadonlySet<string>;
  children: ReactNode;
}): JSX.Element {
  return (
    <OthersMessagesContext.Provider value={ids}>
      {children}
    </OthersMessagesContext.Provider>
  );
}

/** Names the message the links below belong to. */
export function CortexMessage({
  id,
  children,
}: {
  id: string | undefined;
  children: ReactNode;
}): JSX.Element {
  return (
    <MessageContext.Provider value={id}>{children}</MessageContext.Provider>
  );
}

/** Coalesce sibling messages mounting in the same render pass into one batch. */
const BATCH_COALESCE_MS = 16;
/** Reuse recent existence checks across sibling messages and re-renders. */
const CACHE_TTL_MS = 30_000;

interface CachedResult {
  entry: FileResult;
  expiresAt: number;
}

type CortexExistsFetcher = (
  paths: readonly string[],
) => Promise<readonly FileResult[] | null>;

interface PendingBatch {
  fetchBatch: CortexExistsFetcher;
  paths: Set<string>;
  waiters: Array<{
    paths: readonly string[];
    resolve: (results: ReadonlyMap<string, FileResult>) => void;
  }>;
  timer: ReturnType<typeof setTimeout>;
}

const resultCache = new Map<string, Map<string, CachedResult>>();
const pendingBatches = new Map<string, PendingBatch>();

function cacheKeyFor(userId: string, locale: CountryLanguage): string {
  return `${userId}\0${locale}`;
}

function readCachedResults(
  scope: string,
  paths: readonly string[],
  now: number,
): { cached: Map<string, FileResult>; missing: string[] } {
  const bucket = resultCache.get(scope);
  const cached = new Map<string, FileResult>();
  const missing: string[] = [];
  for (const path of paths) {
    const hit = bucket?.get(path);
    if (hit && hit.expiresAt > now) {
      cached.set(path, hit.entry);
    } else {
      missing.push(path);
    }
  }
  return { cached, missing };
}

function storeCachedResults(
  scope: string,
  entries: readonly FileResult[],
  now: number,
): void {
  let bucket = resultCache.get(scope);
  if (!bucket) {
    bucket = new Map();
    resultCache.set(scope, bucket);
  }
  const expiresAt = now + CACHE_TTL_MS;
  for (const entry of entries) {
    bucket.set(entry.path, { entry, expiresAt });
  }
}

/**
 * Coalesces `cortex-exists` POSTs across all mounted messages in a thread so a
 * long thread with 100+ Cortex links sends a handful of deduplicated 32-path
 * batches instead of 100+ simultaneous 1-path POSTs (prod a_YdKZQAtIFQSIjI
 * 12-21 02:14Z: 120 concurrent 79-byte `cortex-exists` POSTs on one thread).
 */
export function requestCortexExists(
  user: JwtPrivatePayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
  paths: readonly string[],
  fetchBatch?: CortexExistsFetcher,
): Promise<ReadonlyMap<string, FileResult>> {
  const uniquePaths = [...new Set(paths.filter((path) => path.length > 0))];
  if (uniquePaths.length === 0) {
    return Promise.resolve(NO_RESULTS);
  }
  const scope = cacheKeyFor(user.id, locale);
  const now = Date.now();
  const { cached, missing } = readCachedResults(scope, uniquePaths, now);
  if (missing.length === 0) {
    return Promise.resolve(cached);
  }

  const defaultFetch: CortexExistsFetcher = async (chunk) => {
    const response = await apiClient.mutate(
      definitions.POST,
      logger,
      user,
      { paths: [...chunk] },
      undefined,
      locale,
    );
    return response.success ? response.data.results : null;
  };

  return new Promise<ReadonlyMap<string, FileResult>>((resolve) => {
    const resolveWithFresh = (
      fetched: ReadonlyMap<string, FileResult>,
    ): void => {
      const merged = new Map(cached);
      for (const path of missing) {
        const entry = fetched.get(path);
        if (entry) {
          merged.set(path, entry);
        }
      }
      resolve(merged);
    };

    let batch = pendingBatches.get(scope);
    if (!batch) {
      batch = {
        fetchBatch: fetchBatch ?? defaultFetch,
        paths: new Set(),
        waiters: [],
        timer: setTimeout(() => {
          pendingBatches.delete(scope);
          if (!batch) {
            return;
          }
          const currentBatch = batch;
          void (async (): Promise<void> => {
            const allPaths = [...currentBatch.paths];
            const fetched = new Map<string, FileResult>();
            for (
              let start = 0;
              start < allPaths.length;
              start += CORTEX_EXISTS_MAX_PATHS
            ) {
              const entries = await currentBatch.fetchBatch(
                allPaths.slice(start, start + CORTEX_EXISTS_MAX_PATHS),
              );
              if (entries) {
                storeCachedResults(scope, entries, Date.now());
                for (const entry of entries) {
                  fetched.set(entry.path, entry);
                }
              }
            }
            for (const waiter of currentBatch.waiters) {
              waiter.resolve(fetched);
            }
          })();
        }, BATCH_COALESCE_MS),
      };
      pendingBatches.set(scope, batch);
    }
    for (const path of missing) {
      batch.paths.add(path);
    }
    batch.waiters.push({ paths: missing, resolve: resolveWithFresh });
  });
}

/** Test hook: clear cached results and pending batch timers. */
export function resetCortexExistsBatcherForTest(): void {
  for (const batch of pendingBatches.values()) {
    clearTimeout(batch.timer);
  }
  pendingBatches.clear();
  resultCache.clear();
}

interface CheckedPaths {
  key: string;
  results: ReadonlyMap<string, FileResult>;
}

interface PendingCheck {
  key: string;
  promise: Promise<ReadonlyMap<string, FileResult>>;
}

export function CortexMarkdownFiles({
  batch,
  streaming,
  children,
}: {
  batch: string;
  streaming: boolean;
  children: ReactNode;
}): JSX.Element {
  const { locale } = useTranslation();
  const user = useOptionalWidgetUser();
  const logger = useOptionalWidgetLogger();
  const [checked, setChecked] = useState<CheckedPaths>();
  const pending = useRef<PendingCheck>(undefined);
  const key =
    !user || user.isPublic || !logger
      ? null
      : JSON.stringify([user.id, locale, batch]);

  useEffect(() => {
    if (!key || !user || user.isPublic || !logger || streaming) {
      return undefined;
    }
    if (pending.current?.key !== key) {
      pending.current = {
        key,
        promise: requestCortexExists(user, locale, logger, batch.split("\n")),
      };
    }
    const subscription = new AbortController();
    void pending.current.promise.then((results) => {
      if (!subscription.signal.aborted) {
        setChecked({ key, results });
      }
      return undefined;
    });
    return (): void => subscription.abort();
  }, [batch, key, user, logger, locale, streaming]);

  // A null context holds links until the batch settles. Guests can still
  // follow a link to the authenticated workspace's sign-in page.
  const results =
    key === null ? NO_RESULTS : checked?.key === key ? checked.results : null;

  return (
    <CortexResultsContext.Provider value={results}>
      {children}
    </CortexResultsContext.Provider>
  );
}

export function CortexMarkdownLink({
  path,
  isDownload,
  children,
}: {
  path: string;
  /** The link hands over the file itself. */
  isDownload: boolean;
  children: ReactNode;
}): JSX.Element {
  const results = useContext(CortexResultsContext);
  const { locale } = useTranslation();
  const pathname = useCortexViewerOrigin();
  const opener = useFileOpener();
  const { t } = scopedTranslation.scopedT(locale);
  const result = results?.get(path);
  const othersMessages = useContext(OthersMessagesContext);
  const messageId = useContext(MessageContext);
  const isOthers = messageId !== undefined && othersMessages.has(messageId);
  const className = "break-all text-primary underline underline-offset-2";
  if (isOthers || result?.exists === false) {
    const unavailable = t("post.unavailable");
    return (
      <span
        role="link"
        aria-disabled="true"
        title={unavailable}
        className="break-all text-muted-foreground [&_code]:text-inherit"
      >
        {children}
      </span>
    );
  }
  if (results === null) {
    return <span className={className}>{children}</span>;
  }
  const target = result?.resolvedPath ?? path;
  const href = isDownload
    ? cortexDownloadUrl("", locale, target)
    : cortexViewerHref(locale, target, pathname);
  if (opener && !isDownload) {
    return (
      <Link
        href={href}
        onNavigate={() => opener.open(target)}
        className={className}
      >
        {children}
      </Link>
    );
  }
  return (
    <ExternalLink
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </ExternalLink>
  );
}
