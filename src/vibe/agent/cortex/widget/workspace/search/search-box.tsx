"use client";

import { cortexFolderName } from "next-vibe/agent/cortex/_shared/roots";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Search } from "next-vibe/ui/components/icons/Search";
import { X } from "next-vibe/ui/components/icons/X";
import { Input } from "next-vibe/ui/components/input";
import { Kbd } from "next-vibe/ui/components/kbd";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { type JSX, useEffect, useId, useMemo, useRef, useState } from "react";

import { EntryIcon } from "../entry/entry-icon";
import {
  findLoaded,
  folderOf,
  type Named,
  type Place,
} from "../workspace-types";

const MAX_NAMES = 8;
const EVERYWHERE_KEYS = "Shift Enter";

/** So long nobody types: the results below follow what is written. */
const PAUSE_MS = 300;

/**
 * One box for both ways to find something: names while typing, Enter opens the
 * first one. The last line, or Shift and Enter, looks in contents and meaning.
 * Above results it is their question: they change with it, no list covers them.
 */
export function SearchBox({
  id,
  names,
  roomy,
  locale,
  onOpen,
  onSearch,
  asked,
}: {
  /** The shortcut puts the cursor here. */
  id: string;
  names: readonly Named[];
  roomy: boolean;
  locale: CountryLanguage;
  onOpen: (place: Place) => void;
  onSearch: (query: string) => void;
  /** What the results in view answer, "" where there are none. */
  asked: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const listId = useId();
  const [query, setQuery] = useState(asked);
  const [open, setOpen] = useState(false);
  /** The names, and after them the full search. */
  const [active, setActive] = useState(0);
  const isAbove = asked !== "";
  /** The question and the address stay one, also after Back. */
  const [answered, setAnswered] = useState(asked);
  if (answered !== asked) {
    setAnswered(asked);
    setQuery(asked);
  }

  const wanted = query.trim();
  const found = useMemo(
    () => findLoaded(query, names, locale).slice(0, MAX_NAMES),
    [names, query, locale],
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
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const step = event.key === "ArrowDown" ? 1 : found.length;
            setActive((active + step) % (found.length + 1));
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
                {name}
              </Span>
              {around ? (
                <Span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                  {around}
                </Span>
              ) : null}
              <Span className="ml-auto shrink-0 text-xs text-muted-foreground">
                {cortexFolderName(folderOf(path), locale)}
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
