"use client";

import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "next-vibe/ui/components/command";
import { FileText } from "next-vibe/ui/components/icons/FileText";
import { Search } from "next-vibe/ui/components/icons/Search";
import { Span } from "next-vibe/ui/components/span";
import { type JSX, useState } from "react";

import { baseName } from "./workspace-types";

/**
 * Ctrl/Cmd+P: jump to an open file or any file of a loaded folder by name,
 * or hand the text to the content search.
 */
export function QuickOpen({
  locale,
  open,
  onOpenChange,
  openPaths,
  loadedPaths,
  onOpenFile,
  onSearchContents,
}: {
  locale: CountryLanguage;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  openPaths: string[];
  loadedPaths: string[];
  onOpenFile: (path: string) => void;
  onSearchContents: (query: string) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [query, setQuery] = useState("");
  const openSet = new Set(openPaths);
  const otherPaths = loadedPaths.filter((path) => !openSet.has(path));

  const close = (): void => {
    setQuery("");
    onOpenChange(false);
  };
  const pick = (path: string): void => {
    close();
    onOpenFile(path);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setQuery("");
        }
        onOpenChange(next);
      }}
    >
      <CommandInput
        placeholder={t("workspace.quickOpenPlaceholder")}
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        <CommandEmpty>{t("workspace.quickOpenEmpty")}</CommandEmpty>
        {openPaths.length > 0 ? (
          <CommandGroup heading={t("workspace.quickOpenOpenFiles")}>
            {openPaths.map((path) => (
              <CommandItem
                key={`open-${path}`}
                value={path}
                onSelect={() => pick(path)}
              >
                <FileText className="mr-2 h-4 w-4 text-muted-foreground" />
                <Span className="font-medium">{baseName(path)}</Span>
                <Span className="ml-2 truncate font-mono text-xs text-muted-foreground">
                  {path}
                </Span>
              </CommandItem>
            ))}
          </CommandGroup>
        ) : null}
        {otherPaths.length > 0 ? (
          <CommandGroup heading={t("workspace.quickOpenFiles")}>
            {otherPaths.map((path) => (
              <CommandItem
                key={`file-${path}`}
                value={path}
                onSelect={() => pick(path)}
              >
                <FileText className="mr-2 h-4 w-4 text-muted-foreground" />
                <Span className="font-medium">{baseName(path)}</Span>
                <Span className="ml-2 truncate font-mono text-xs text-muted-foreground">
                  {path}
                </Span>
              </CommandItem>
            ))}
          </CommandGroup>
        ) : null}
        {query.trim().length > 0 ? (
          <CommandGroup>
            <CommandItem
              // Always listed: cmdk matches it against any typed text.
              value={`${query} ${t("workspace.searchTab")}`}
              onSelect={() => {
                const text = query.trim();
                close();
                onSearchContents(text);
              }}
            >
              <Search className="mr-2 h-4 w-4 text-muted-foreground" />
              {t("workspace.quickOpenSearch", { query: query.trim() })}
            </CommandItem>
          </CommandGroup>
        ) : null}
      </CommandList>
    </CommandDialog>
  );
}
