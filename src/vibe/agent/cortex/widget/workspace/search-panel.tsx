"use client";

import type { CortexSearchResponseOutput } from "next-vibe/agent/cortex/search/definition";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { FileText } from "next-vibe/ui/components/icons/FileText";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Input } from "next-vibe/ui/components/input";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import { baseName } from "./workspace-types";

export type SearchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "done";
      results: CortexSearchResponseOutput["results"];
    };

/** Full-text hits come back as `<b>term</b>`: render those as marks. */
const HIT_PATTERN = /<b>(.*?)<\/b>/g;

function Excerpt({ text }: { text: string }): JSX.Element {
  // split() with one capture group alternates plain text and hits.
  const parts = text.split(HIT_PATTERN);
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <Span
            // oxlint-disable-next-line react/no-array-index-key -- positional, static text
            key={index}
            className="rounded-sm bg-amber-500/25 font-medium text-foreground"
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

/** Content + filename search over the whole cortex (cortex-search). */
export function SearchPanel({
  locale,
  query,
  state,
  onQueryChange,
  onSearch,
  onOpenFile,
}: {
  locale: CountryLanguage;
  query: string;
  state: SearchState;
  onQueryChange: (query: string) => void;
  onSearch: () => void;
  onOpenFile: (path: string) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="flex min-h-0 flex-1 flex-col">
      <Div className="flex flex-col gap-1.5 p-2">
        <Input
          type="text"
          value={query}
          placeholder={t("workspace.searchPlaceholder")}
          aria-label={t("workspace.searchPlaceholder")}
          onChangeText={onQueryChange}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onSearch();
            }
          }}
          className="h-8 text-sm"
        />
        <Span className="px-0.5 text-xs text-muted-foreground">
          {t("workspace.searchHint")}
        </Span>
      </Div>
      <Div className="min-h-0 flex-1 overflow-y-auto">
        {state.status === "loading" ? (
          <Div className="flex items-center gap-2 px-3 py-4 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            {t("workspace.loading")}
          </Div>
        ) : null}
        {state.status === "error" ? (
          <Div className="px-3 py-4 text-xs text-destructive">
            {t("workspace.searchFailed", { message: state.message })}
          </Div>
        ) : null}
        {state.status === "done" && state.results.length === 0 ? (
          <Div className="px-3 py-4 text-xs text-muted-foreground">
            {t("workspace.searchNoResults")}
          </Div>
        ) : null}
        {state.status === "done"
          ? state.results.map((result) => (
              <Button
                key={result.resultPath}
                type="button"
                variant="ghost"
                onClick={() => onOpenFile(result.resultPath)}
                title={result.resultPath}
                className="h-auto w-full flex-col items-start gap-0.5 rounded-none px-3 py-2 text-left font-normal hover:bg-muted/60"
              >
                <Span className="flex w-full items-center gap-1.5 text-sm">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <Span className="truncate font-medium">
                    {baseName(result.resultPath)}
                  </Span>
                </Span>
                <Span className="w-full truncate font-mono text-xs text-muted-foreground">
                  {result.resultPath}
                </Span>
                {result.excerpt ? (
                  <Span className="line-clamp-2 w-full whitespace-normal text-xs text-foreground/70">
                    <Excerpt text={result.excerpt} />
                  </Span>
                ) : null}
              </Button>
            ))
          : null}
      </Div>
    </Div>
  );
}
