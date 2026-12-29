"use client";

import { readableFileName } from "next-vibe/agent/cortex/_shared/readable-file-name";
import {
  cortexFolderName,
  cortexPlaceName,
  cortexRootOf,
} from "next-vibe/agent/cortex/_shared/roots";
import { readableText } from "next-vibe/agent/cortex/_shared/text-utils";
import searchDefinitions from "next-vibe/agent/cortex/search/definition";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Search } from "next-vibe/ui/components/icons/Search";
import { X } from "next-vibe/ui/components/icons/X";
import { Input } from "next-vibe/ui/components/input";
import { Kbd } from "next-vibe/ui/components/kbd";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, useEffect, useId, useMemo, useRef, useState } from "react";

import { EntryIcon } from "../entry/entry-icon";
import {
  bestOfEach,
  findLoaded,
  type Named,
  type Place,
} from "../workspace-types";

/** One line below the box. */
interface Suggestion {
  path: string;
  /** The real name, where the path does not say it. */
  name: string | undefined;
  isFolder: boolean;
  /** The words around the hit. */
  around?: string;
}

/** More than these nobody reads while typing. */
const MAX_HITS = 5;
const EVERYWHERE_KEYS = "Shift Enter";
const EVERYWHERE = "everywhere";

/** So long nobody types: then the server is asked. */
const PAUSE_MS = 300;

/** What holds the words, everywhere, once nobody types for a moment. */
function useWordHits(
  wanted: string,
  user: JwtPayloadType,
  logger: EndpointLogger,
): Suggestion[] {
  const [asked, setAsked] = useState("");
  useEffect(() => {
    const pause = setTimeout(() => setAsked(wanted), PAUSE_MS);
    return (): void => clearTimeout(pause);
  }, [wanted]);
  const search = useEndpoint(
    searchDefinitions,
    useMemo(
      () => ({
        read: {
          initialState: { query: asked, path: "/", wordsOnly: true },
          queryOptions: { enabled: asked !== "", refetchOnWindowFocus: false },
        },
      }),
      [asked],
    ),
    logger,
    user,
  );
  const answer = search.read?.data;
  // The last answer stays while the same word is written on.
  return answer && wanted !== "" && wanted.startsWith(answer.responseQuery)
    ? answer.results.map(({ resultPath, title, excerpt }) => ({
        path: resultPath,
        name: title,
        isFolder: false,
        around: readableText(excerpt.replaceAll(/<\/?b>/g, "")),
      }))
    : [];
}

/**
 * One box for both ways to find something: the best matches while typing,
 * Enter opens the first one. The last line, or Shift and Enter, shows all of
 * them and what means the same. Above results it is their question: they change
 * with it, no list covers them.
 */
export function SearchBox({
  id,
  names,
  roomy,
  locale,
  user,
  logger,
  onOpen,
  onSearch,
  asked,
}: {
  /** The shortcut puts the cursor here. */
  id: string;
  names: readonly Named[];
  roomy: boolean;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  onOpen: (place: Place) => void;
  onSearch: (query: string) => void;
  /** What the results in view answer, "" where there are none. */
  asked: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const listId = useId();
  const [query, setQuery] = useState(asked);
  const [open, setOpen] = useState(false);
  /** A match by its path, or the full search. Null is the first line. */
  const [chosen, setChosen] = useState<string | null>(null);
  const isAbove = asked !== "";
  /** The question and the address stay one, also after Back. */
  const [answered, setAnswered] = useState(asked);
  if (answered !== asked) {
    setAnswered(asked);
    setQuery(asked);
  }

  const wanted = query.trim();
  const everywhere = useWordHits(isAbove ? "" : wanted, user, logger);
  const found = useMemo(() => {
    const loaded = findLoaded(query, names, locale);
    const known = new Set(loaded.map(({ path }) => path));
    return bestOfEach<Suggestion>(
      [...loaded, ...everywhere.filter(({ path }) => !known.has(path))],
      MAX_HITS,
    );
  }, [everywhere, names, query, locale]);
  // More matches may arrive: the marked one stays marked.
  const active =
    chosen === EVERYWHERE
      ? found.length
      : Math.max(
          0,
          found.findIndex(({ path }) => path === chosen),
        );
  const shown = open && wanted !== "" && !isAbove;
  const ask = useRef(onSearch);
  useEffect(() => {
    ask.current = onSearch;
  });
  useEffect(() => {
    if (!isAbove || wanted === "" || wanted === answered) {
      return undefined;
    }
    const pause = setTimeout(() => {
      setAnswered(wanted);
      ask.current(wanted);
    }, PAUSE_MS);
    return (): void => clearTimeout(pause);
  }, [answered, isAbove, wanted]);

  const run = (index: number): void => {
    const hit = found[index];
    setOpen(false);
    if (hit) {
      setQuery("");
      onOpen({ view: hit.isFolder ? "folder" : "file", path: hit.path });
    } else if (wanted !== "") {
      onSearch(query.trim());
    }
  };
  const optionClass = (index: number): string =>
    cn(
      "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 text-sm",
      roomy ? "min-h-11" : "min-h-9",
      index === active ? "bg-accent text-accent-foreground" : "",
    );

  return (
    <Div className="relative min-w-0 flex-1">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        id={id}
        type="text"
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- the results below hold icons, a datalist cannot
        role="combobox"
        aria-expanded={shown}
        aria-controls={listId}
        aria-activedescendant={shown ? `${listId}${active}` : undefined}
        aria-label={t("search.box")}
        placeholder={t("search.hint")}
        autoComplete="off"
        value={query}
        onChangeText={(text) => {
          setQuery(text);
          setChosen(null);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const step = event.key === "ArrowDown" ? 1 : found.length;
            const next = found[(active + step) % (found.length + 1)];
            setChosen(next?.path ?? EVERYWHERE);
          } else if (event.key === "Enter") {
            event.preventDefault();
            run(event.shiftKey || isAbove ? found.length : active);
          } else if (event.key === "Escape" && query !== "") {
            // Closes the results, not the dialog around them.
            event.preventDefault();
            event.stopPropagation();
            setQuery("");
          }
        }}
        className={cn("pl-9 pr-16", roomy ? "h-11" : "h-9")}
      />
      {query ? (
        <Button
          type="button"
          variant="ghost"
          size="unset"
          aria-label={t("search.clear")}
          title={t("search.clear")}
          onClick={() => setQuery("")}
          className="absolute right-1.5 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
        >
          <X className="h-4 w-4" />
        </Button>
      ) : roomy ? null : (
        <Kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border bg-muted px-1.5 text-xs text-muted-foreground">
          {t("search.keys")}
        </Kbd>
      )}
      {shown ? (
        <Div
          id={listId}
          // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- the results hold icons, a datalist cannot
          role="listbox"
          ariaLabel={t("search.box")}
          // The box keeps the cursor while a result is clicked.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-50 mt-1 rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg"
        >
          {found.map(({ path, name, isFolder, around }, index) => (
            <Div
              key={path}
              id={`${listId}${index}`}
              // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- see the list above
              role="option"
              aria-selected={active === index}
              onClick={() => run(index)}
              className={optionClass(index)}
            >
              <EntryIcon path={path} isFolder={isFolder} />
              <Span
                className={cn("truncate", around && "max-w-[50%] shrink-0")}
              >
                {name ?? readableFileName(path, locale)}
              </Span>
              {around ? (
                <Span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                  {around}
                </Span>
              ) : null}
              <Span className="ml-auto shrink-0 text-xs text-muted-foreground">
                {roomy
                  ? cortexFolderName(cortexRootOf(path) ?? path, locale)
                  : cortexPlaceName(path, locale)}
              </Span>
              {index === active && !roomy ? (
                <Kbd className="shrink-0 text-xs text-muted-foreground">
                  Enter
                </Kbd>
              ) : null}
            </Div>
          ))}
          <Div
            id={`${listId}${found.length}`}
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- see the list above
            role="option"
            aria-selected={active === found.length}
            onClick={() => run(found.length)}
            className={cn(
              optionClass(found.length),
              // Another way to find, not one more name.
              found.length > 0 && "mt-1 rounded-t-none border-t",
            )}
          >
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Span className="min-w-0 flex-1 truncate">
              {t("search.everywhere", { query: query.trim() })}
            </Span>
            {roomy ? null : (
              <Kbd className="shrink-0 text-xs text-muted-foreground">
                {found.length > 0 ? EVERYWHERE_KEYS : "Enter"}
              </Kbd>
            )}
          </Div>
        </Div>
      ) : null}
    </Div>
  );
}
