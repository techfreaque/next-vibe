"use client";

import { useCortexViewerOrigin } from "next-vibe/agent/cortex/_shared/use-viewer-origin";
import { cortexViewerHref } from "next-vibe/agent/cortex/_shared/viewer-link";
import definitions, {
  CORTEX_EXISTS_MAX_PATHS,
  type CortexExistsResponse,
} from "next-vibe/agent/cortex/exists/definition";
import { scopedTranslation } from "next-vibe/agent/cortex/exists/i18n";
import { useTranslation } from "next-vibe/core/i18n/core/client";
import { ExternalLink } from "next-vibe/ui/components/link";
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
  var __vibeCortexMarkdownResults:
    | Context<ReadonlyMap<string, FileResult> | null>
    | undefined;
}

const CortexResultsContext = (globalThis.__vibeCortexMarkdownResults ??=
  createContext<ReadonlyMap<string, FileResult> | null>(null));

const NO_RESULTS: ReadonlyMap<string, FileResult> = new Map();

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
    if (!key || !user || !logger || streaming) {
      return undefined;
    }
    const checkPaths = async (): Promise<ReadonlyMap<string, FileResult>> => {
      const paths = batch.split("\n");
      const results = new Map<string, FileResult>();
      for (
        let start = 0;
        start < paths.length;
        start += CORTEX_EXISTS_MAX_PATHS
      ) {
        const response = await apiClient.mutate(
          definitions.POST,
          logger,
          user,
          { paths: paths.slice(start, start + CORTEX_EXISTS_MAX_PATHS) },
          undefined,
          locale,
        );
        if (response.success) {
          for (const entry of response.data.results) {
            results.set(entry.path, entry);
          }
        }
      }
      return results;
    };
    if (pending.current?.key !== key) {
      pending.current = { key, promise: checkPaths() };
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
  children,
}: {
  path: string;
  children: ReactNode;
}): JSX.Element {
  const results = useContext(CortexResultsContext);
  const { locale } = useTranslation();
  const pathname = useCortexViewerOrigin();
  const { t } = scopedTranslation.scopedT(locale);
  const result = results?.get(path);
  const className = "break-all text-primary underline underline-offset-2";
  if (result?.exists === false) {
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
  return (
    <ExternalLink
      href={cortexViewerHref(locale, result?.resolvedPath ?? path, pathname)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </ExternalLink>
  );
}
