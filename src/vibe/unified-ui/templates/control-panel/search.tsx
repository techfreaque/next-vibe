"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Filter } from "next-vibe/ui/components/icons/Filter";
import { Layers } from "next-vibe/ui/components/icons/Layers";
import { Search } from "next-vibe/ui/components/icons/Search";
import { Star } from "next-vibe/ui/components/icons/Star";
import { X } from "next-vibe/ui/components/icons/X";
import { Input } from "next-vibe/ui/components/input";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "next-vibe/ui/components/popover";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import {
  type JSX,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useId,
  useState,
} from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { cn } from "../../_shared/cn";
import { scopedTranslation } from "./i18n";

export type SearchFacetKind = "filter" | "group" | "favorite";

export interface SearchFacet {
  id: string;
  kind: SearchFacetKind;
  label: string;
  onRemove: () => void;
}

export interface SearchOption {
  id: string;
  label: string;
  active: boolean;
  onSelect: () => void;
}

const facetIcons = {
  filter: Filter,
  group: Layers,
  favorite: Star,
} satisfies Record<SearchFacetKind, typeof Filter>;

function OptionList({
  options,
}: {
  options: readonly SearchOption[];
}): JSX.Element | null {
  if (!options.length) {
    return null;
  }
  return (
    <Div className="flex min-w-0 flex-col">
      {options.map((option) => (
        <Button
          key={option.id}
          type="button"
          variant="ghost"
          size="unset"
          aria-pressed={option.active}
          className="h-auto min-h-8 w-full justify-start gap-2 rounded px-2 py-1 text-start text-sm font-normal whitespace-normal @max-lg/cp:min-h-11"
          onClick={option.onSelect}
        >
          <Check
            className={cn(
              "size-3.5 shrink-0 text-primary",
              !option.active && "invisible",
            )}
            aria-hidden="true"
          />
          <Span className="min-w-0 [overflow-wrap:anywhere]">
            {option.label}
          </Span>
        </Button>
      ))}
    </Div>
  );
}

function PanelColumn({
  icon: Icon,
  title,
  tone,
  children,
}: {
  icon: typeof Filter;
  title: string;
  tone: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-col gap-1.5 p-3 @2xl/sp:border-s @2xl/sp:first:border-s-0">
      <P className="flex flex-row items-center gap-2 px-2 text-sm font-semibold">
        <Icon className={cn("size-4", tone)} aria-hidden="true" />
        {title}
      </P>
      {children}
    </Div>
  );
}

/**
 * Odoo-style search: one box holding the active facets as chips plus free
 * text, and a caret that opens Filters, Group By and Favorites. Filter
 * options and fields come from the endpoint definition.
 */
export function ControlPanelSearch({
  locale,
  value,
  onSearch,
  maxLength = 200,
  searchable,
  placeholder,
  facets,
  filters = [],
  filterFields,
  groupBy = [],
  favorites = [],
  onSaveFavorite,
  disabled,
}: {
  locale: CountryLanguage;
  value: string;
  onSearch: (value: string) => void;
  maxLength?: number;
  /** False when the definition has no free-text field: the box shows facets only. */
  searchable: boolean;
  placeholder?: string;
  facets: readonly SearchFacet[];
  filters?: readonly SearchOption[];
  /** The definition's other filter fields plus an apply button. */
  filterFields?: ReactNode;
  groupBy?: readonly SearchOption[];
  favorites?: readonly SearchOption[];
  onSaveFavorite?: () => void;
  disabled?: boolean;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<{
    base: string;
    text: string;
    requested?: string;
  }>();
  const currentDraft =
    draft && (draft.base === value || draft.requested === value)
      ? draft
      : undefined;
  const text = currentDraft?.text ?? value;
  const query = text.trim();
  const requested = currentDraft?.requested;
  const applySearch = useEffectEvent(onSearch);
  useEffect(() => {
    if (!searchable || disabled || (requested ?? value) === query) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setDraft((current) => current && { ...current, requested: query });
      applySearch(query);
    }, 300);
    return (): void => clearTimeout(timer);
  }, [disabled, query, requested, searchable, value]);
  const inputId = useId();
  const panelId = useId();
  const hasFilters = filters.length > 0 || Boolean(filterFields);
  const hasPanel =
    hasFilters ||
    groupBy.length > 0 ||
    favorites.length > 0 ||
    Boolean(onSaveFavorite);
  // No free text and no active facet: no fake search box. A list with
  // filters, grouping or favorites keeps a compact Filters button.
  const compact = !searchable && facets.length === 0;
  if (compact && !hasPanel) {
    return null;
  }
  return (
    <Popover open={open} onOpenChange={setOpen} modal={false}>
      <PopoverAnchor asChild>
        <Div
          className={cn(
            "flex min-h-9 min-w-0 flex-row items-stretch rounded-md border bg-background focus-within:border-primary/60 focus-within:ring-1 focus-within:ring-primary/30 @max-lg/cp:min-h-11",
            compact && "w-fit",
          )}
          data-control-panel-search=""
        >
          {!compact && (
            // Chips wrap in here; the panel button keeps its place beside them.
            <Div className="flex min-w-0 flex-1 flex-row flex-wrap items-center gap-1 ps-2">
              <Search
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              {facets.map((facet) => {
                const Icon = facetIcons[facet.kind];
                return (
                  <Span
                    key={facet.id}
                    className="inline-flex h-6 max-w-full min-w-0 flex-row items-center gap-1 rounded bg-muted ps-1.5 text-xs font-medium text-foreground"
                  >
                    <Icon
                      className="size-3 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <Span className="min-w-0 truncate">{facet.label}</Span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="unset"
                      className="size-6 shrink-0 rounded p-0 hover:bg-foreground/10"
                      aria-label={t("removeFacet", { label: facet.label })}
                      onClick={facet.onRemove}
                    >
                      <X className="size-3" aria-hidden="true" />
                    </Button>
                  </Span>
                );
              })}
              {searchable ? (
                <Div
                  className={cn(
                    "flex min-w-24 flex-1 flex-row items-center",
                    facets.length > 0 && "@max-lg/cp:basis-full",
                  )}
                >
                  <Input
                    id={inputId}
                    type="text"
                    value={text}
                    disabled={disabled}
                    placeholder={placeholder ?? t("search")}
                    aria-label={t("searchLabel")}
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={maxLength}
                    className="h-8 min-w-0 flex-1 border-0 bg-transparent px-1 text-sm shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
                    onChangeText={(next) =>
                      setDraft({ base: value, text: next, requested })
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        if (!disabled && (requested ?? value) !== query) {
                          setDraft(
                            (current) =>
                              current && { ...current, requested: query },
                          );
                          onSearch(query);
                        }
                      }
                    }}
                  />
                  {text && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="unset"
                      className="me-1 size-7 shrink-0 rounded p-0"
                      aria-label={t("removeFacet", { label: text })}
                      disabled={disabled}
                      onClick={() =>
                        setDraft({ base: value, text: "", requested })
                      }
                    >
                      <X className="size-4" aria-hidden="true" />
                    </Button>
                  )}
                </Div>
              ) : null}
            </Div>
          )}
          {hasPanel && (
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="unset"
                className={cn(
                  "h-auto min-h-8 shrink-0 @max-lg/cp:min-h-11",
                  compact
                    ? "gap-1.5 rounded-md px-3 text-sm"
                    : "w-9 rounded-none rounded-e-md border-s p-0 @max-lg/cp:w-11",
                )}
                aria-label={compact ? undefined : t("toggleSearchPanel")}
                aria-expanded={open}
                {...{ "aria-controls": panelId }}
              >
                {compact && (
                  <>
                    <Filter className="size-4" aria-hidden="true" />
                    {t("filters")}
                  </>
                )}
                <ChevronDown
                  className={cn(
                    "size-4 transition-transform",
                    open && "rotate-180",
                  )}
                  aria-hidden="true"
                />
              </Button>
            </PopoverTrigger>
          )}
        </Div>
      </PopoverAnchor>
      {hasPanel && (
        <PopoverContent
          id={panelId}
          align="center"
          sideOffset={6}
          collisionPadding={8}
          forceMount
          className="@container/sp w-[min(56rem,calc(100vw-1rem))] max-h-[min(36rem,calc(100dvh-8rem))] overflow-y-auto p-0 data-[state=closed]:hidden"
        >
          <Div className="grid min-w-0 grid-cols-1 divide-y @2xl/sp:grid-cols-3 @2xl/sp:divide-y-0">
            {hasFilters && (
              <PanelColumn
                icon={Filter}
                title={t("filters")}
                tone="text-primary"
              >
                <OptionList options={filters} />
                {filterFields && (
                  <Div
                    className={cn(
                      "flex min-w-0 flex-col gap-3 px-2",
                      filters.length > 0 && "mt-1 border-t pt-3",
                    )}
                  >
                    {filterFields}
                  </Div>
                )}
              </PanelColumn>
            )}
            {groupBy.length > 0 && (
              <PanelColumn icon={Layers} title={t("groupBy")} tone="text-info">
                <OptionList options={groupBy} />
              </PanelColumn>
            )}
            {(favorites.length > 0 || onSaveFavorite) && (
              <PanelColumn
                icon={Star}
                title={t("favorites")}
                tone="text-warning"
              >
                <OptionList options={favorites} />
                {onSaveFavorite && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="unset"
                    className="h-8 justify-start px-2 text-sm font-normal text-muted-foreground @max-lg/cp:h-11"
                    disabled={disabled}
                    onClick={onSaveFavorite}
                  >
                    {t("saveSearch")}
                  </Button>
                )}
              </PanelColumn>
            )}
          </Div>
        </PopoverContent>
      )}
    </Popover>
  );
}
