"use client";

import { useFileOpener } from "next-vibe/agent/cortex/_shared/file-opener";
import { readableFileName } from "next-vibe/agent/cortex/_shared/readable-file-name";
import { cortexPlaceName } from "next-vibe/agent/cortex/_shared/roots";
import { readableText } from "next-vibe/agent/cortex/_shared/text-utils";
import searchDefinitions, {
  type CortexSearchResponseOutput,
} from "next-vibe/agent/cortex/search/definition";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Search } from "next-vibe/ui/components/icons/Search";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import { H3, P } from "next-vibe/ui/components/typography";
import { getElementById } from "next-vibe/ui/lib/dom";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, useEffect, useMemo } from "react";

import { EntryIcon } from "../entry/entry-icon";
import { FilePreview } from "../folder/file-preview";
import { PlaceTitle } from "../place-title";
import { findByName, type Named } from "../workspace-types";

const MAX_RESULTS = 30;
const MAX_NAMES = 10;
/** So few leave room for the text of the best one. */
const FEW_RESULTS = 3;
/** What is only loosely related is no list to work through. */
const MAX_DISTANT = 3;

const hitId = (path: string): string => `hit:${path}`;

type Hit = Omit<CortexSearchResponseOutput["results"][number], "updatedAt">;

/** Full-text hits come back as `<b>term</b>`: render those as marks. */
const HIT_PATTERN = /<b>(.*?)<\/b>/g;

function Excerpt({ text }: { text: string }): JSX.Element {
  // split() with one capture group alternates plain text and hits.
  return (
    <>
      {text.split(HIT_PATTERN).map((part, index) =>
        index % 2 === 1 ? (
          <Span
            // oxlint-disable-next-line react/no-array-index-key -- positional, static text
            key={index}
            className="rounded-sm bg-primary/15 font-medium text-foreground"
          >
            {part}
          </Span>
        ) : (
          part
        ),
      )}
    </>
  );
}

/**
 * What was found in names and contents of everything: first what holds the
 * words, then what means the same. Weaker guesses never pass as results.
 */
export function SearchView({
  query,
  titleId,
  online,
  names,
  locale,
  user,
  logger,
  cameFrom,
  onOpenFile,
  onRetry,
}: {
  query: string;
  titleId: string;
  online: boolean;
  /** Everything whose name is known, also without a connection. */
  names: readonly Named[];
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  /** The result that was opened from here before. */
  cameFrom: string | null;
  onOpenFile: (path: string) => void;
  onRetry: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const opener = useFileOpener();
  const search = useEndpoint(
    searchDefinitions,
    useMemo(
      () => ({
        read: {
          initialState: { query, path: "/", maxResults: MAX_RESULTS },
          queryOptions: { enabled: true, refetchOnWindowFocus: false },
        },
      }),
      [query],
    ),
    logger,
    user,
  );
  const response = search.read?.response;
  const answer = search.read?.data;
  // The last answer stays until the next one is here. It may be to other words.
  const results = answer?.responseQuery === query ? answer.results : undefined;
  const found = Map.groupBy(results ?? [], ({ match }) => match);
  const byName = findByName(query, names, locale)
    .filter(({ isFolder }) => !isFolder)
    .slice(0, MAX_NAMES)
    .map(
      ({ path }): Hit =>
        results?.find(({ resultPath }) => resultPath === path) ?? {
          resultPath: path,
          excerpt: "",
          score: 1,
          match: "words",
        },
    );
  const words = [...byName, ...(found.get("words") ?? [])].filter(
    ({ resultPath }, at, all) =>
      all.findIndex((hit) => hit.resultPath === resultPath) === at,
  );
  const meaning = (found.get("meaning") ?? []).filter(
    (hit) => !byName.includes(hit),
  );
  const distant = (found.get("distant") ?? []).slice(0, MAX_DISTANT);
  const nothingFits = words.length === 0 && meaning.length === 0;
  // One hit, or few and one of that name: what it says is the next question.
  const fitting = [...words, ...meaning];
  const best =
    results &&
    (fitting.length === 1 ||
      (byName.length === 1 && fitting.length <= FEW_RESULTS))
      ? fitting[0]
      : undefined;
  const isBack =
    cameFrom !== null &&
    [...words, ...meaning, ...distant].some(
      ({ resultPath }) => resultPath === cameFrom,
    );
  useEffect(() => {
    if (isBack && cameFrom !== null) {
      getElementById(hitId(cameFrom))?.focus();
    }
  }, [isBack, cameFrom]);
  const hits = (group: readonly Hit[]): JSX.Element => (
    <HitList hits={group} locale={locale} onOpenFile={onOpenFile} />
  );
  return (
    <Div className="h-full overflow-y-auto">
      <Div className="flex w-full max-w-4xl flex-col gap-6 px-4 py-6 sm:px-8">
        <PlaceTitle id={titleId}>{t("search.title", { query })}</PlaceTitle>
        {!online ? (
          // What was asked before may still be there. A new question is not.
          <Div className="flex flex-wrap items-center gap-3">
            <P className="m-0 text-sm text-muted-foreground">
              {t("search.offline")}
            </P>
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              {t("folder.retry")}
            </Button>
          </Div>
        ) : null}
        {online && results && nothingFits ? (
          <EmptyBlock
            icon={<Search className="h-8 w-8" />}
            title={t(distant.length > 0 ? "search.noneFits" : "search.none")}
            message={t(
              // Without an index of meanings only words were compared.
              answer?.searchMode === "hybrid"
                ? "search.noneHint"
                : "search.noneHintWords",
            )}
            className="pb-4"
          />
        ) : null}
        {/* Names are known here: they never wait for an answer. */}
        {words.length > 0 ? hits(words) : null}
        {online && response?.success === false ? (
          <EmptyBlock
            title={t("search.failed")}
            message={t("search.failedText")}
            action={{ label: t("folder.retry"), onClick: onRetry }}
          />
        ) : online && !results ? (
          <Div className="flex flex-col gap-4">
            {[0, 1, 2].map((row) => (
              <Div key={row} className="flex flex-col gap-2 py-2">
                <Skeleton className="h-3 w-48" />
                <Skeleton className="h-2.5 w-full max-w-lg" />
              </Div>
            ))}
          </Div>
        ) : null}
        {meaning.length > 0 ? (
          <Div className="flex flex-col gap-1">
            <H3 className="m-0 text-sm font-medium text-muted-foreground">
              {t("search.byMeaning")}
            </H3>
            {hits(meaning)}
          </Div>
        ) : null}
        {best ? (
          <FilePreview
            path={best.resultPath}
            name={
              opener?.nameOf(best.resultPath) ??
              best.title ??
              readableFileName(best.resultPath, locale)
            }
            short={false}
            locale={locale}
            user={user}
            logger={logger}
            onOpen={() => onOpenFile(best.resultPath)}
          />
        ) : null}
        {nothingFits && distant.length > 0 ? (
          <Div className="flex flex-col gap-1">
            <H3 className="m-0 text-sm font-medium text-muted-foreground">
              {t("search.closest")}
            </H3>
            {hits(distant)}
          </Div>
        ) : null}
      </Div>
    </Div>
  );
}

function HitList({
  hits,
  locale,
  onOpenFile,
}: {
  hits: readonly Hit[];
  locale: CountryLanguage;
  onOpenFile: (path: string) => void;
}): JSX.Element {
  const opener = useFileOpener();
  return (
    <Div className="flex flex-col">
      {hits.map(({ resultPath, title, excerpt }) => {
        const place = cortexPlaceName(resultPath, locale);
        const text = readableText(excerpt);
        return (
          <Button
            key={resultPath}
            id={hitId(resultPath)}
            type="button"
            variant="ghost"
            size="unset"
            onClick={() => onOpenFile(resultPath)}
            className="-mx-2 items-start justify-start gap-3 whitespace-normal rounded-md px-2 py-3 text-left font-normal"
          >
            <EntryIcon path={resultPath} className="mt-0.5" />
            <Span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <Span className="flex flex-wrap items-baseline gap-x-2">
                <Span className="font-medium [overflow-wrap:anywhere]">
                  {opener?.nameOf(resultPath) ??
                    title ??
                    readableFileName(resultPath, locale)}
                </Span>
                {place ? (
                  <Span className="text-xs text-muted-foreground">{place}</Span>
                ) : null}
              </Span>
              {text ? (
                <Span className="line-clamp-2 text-sm text-muted-foreground [overflow-wrap:anywhere]">
                  <Excerpt text={text} />
                </Span>
              ) : null}
            </Span>
          </Button>
        );
      })}
    </Div>
  );
}
