"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { BarChart3 } from "next-vibe/ui/components/icons/BarChart3";
import { CalendarDays } from "next-vibe/ui/components/icons/CalendarDays";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { LayoutGrid } from "next-vibe/ui/components/icons/LayoutGrid";
import { List } from "next-vibe/ui/components/icons/List";
import { Pin } from "next-vibe/ui/components/icons/Pin";
import { Settings } from "next-vibe/ui/components/icons/Settings";
import { SquareKanban } from "next-vibe/ui/components/icons/SquareKanban";
import { Table } from "next-vibe/ui/components/icons/Table";
import { X } from "next-vibe/ui/components/icons/X";
import { Li } from "next-vibe/ui/components/li";
import { Nav } from "next-vibe/ui/components/nav";
import { Ol } from "next-vibe/ui/components/ol";
import { SlotPortal } from "next-vibe/ui/components/slot-portal";
import { Span } from "next-vibe/ui/components/span";
import { H1 } from "next-vibe/ui/components/typography";
import { Fragment, type JSX, type ReactNode, useEffect } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { toIntlLocale } from "../../../core/i18n/core/language-utils";
import { cn } from "../../_shared/cn";
import { computePaginationBounds } from "../../widgets/containers/pagination/range";
import {
  type ControlPanelPageAction,
  type ToolPageFrame,
  useToolPageFrame,
  useToolTrail,
} from "./context";
import { scopedTranslation } from "./i18n";

export type ControlPanelViewMode =
  | "list"
  | "cards"
  | "group"
  | "calendar"
  | "pivot"
  | "graph";

const viewIcons = {
  list: List,
  cards: LayoutGrid,
  group: SquareKanban,
  calendar: CalendarDays,
  pivot: Table,
  graph: BarChart3,
} satisfies Record<ControlPanelViewMode, typeof List>;

/** Ancestors from the host plus the open page as the last, current crumb. */
export function ControlPanelBreadcrumbs({
  locale,
  current,
  className,
  page = false,
  titleBelow = false,
}: {
  locale: CountryLanguage;
  current: string;
  className?: string;
  page?: boolean;
  titleBelow?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const trail = useToolTrail();
  // An order and its invoice both carry the name of the customer.
  const items = (trail?.items ?? []).map((item) =>
    item.kind && item.label === current ? { ...item, label: item.kind } : item,
  );
  const Title = titleBelow ? Div : H1;
  return (
    <Nav
      aria-label={t("breadcrumbs")}
      className={cn("min-w-0", className)}
      data-control-panel-breadcrumbs=""
    >
      <Ol
        className={cn(
          "flex min-w-0 flex-wrap items-center gap-x-1",
          page ? "text-sm" : "text-base leading-6 @max-lg/cp:text-sm",
        )}
      >
        {items.map((item) => (
          <Fragment key={item.id}>
            <Li className="min-w-0 max-w-[14rem] wrap-anywhere @max-lg/cp:hidden">
              {item.onClick ? (
                <Button
                  type="button"
                  variant="link"
                  size="unset"
                  className="h-auto max-w-full justify-start p-0 text-base font-normal text-primary @max-lg/cp:text-sm"
                  onClick={item.onClick}
                >
                  <Span className="min-w-0 whitespace-normal wrap-anywhere text-start">
                    {item.label}
                  </Span>
                </Button>
              ) : (
                <Span className="text-muted-foreground">{item.label}</Span>
              )}
            </Li>
            <Li
              aria-hidden="true"
              className="text-muted-foreground @max-lg/cp:hidden"
            >
              /
            </Li>
          </Fragment>
        ))}
        {items.length > 0 && items.at(-1)?.onClick && (
          <Li className="hidden @max-lg/cp:block">
            <Button
              type="button"
              variant="ghost"
              size="unset"
              className="size-9 shrink-0 p-0"
              aria-label={t("backTo", { name: items.at(-1)?.label ?? "" })}
              onClick={items.at(-1)?.onClick}
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </Button>
          </Li>
        )}
        <Li aria-current="page" className="min-w-0 flex-1">
          {/* The page title: the only h1 on a tool page. */}
          <Title
            className={cn(
              "m-0 min-w-0 font-semibold text-foreground",
              page
                ? "overflow-hidden text-ellipsis text-2xl leading-tight tracking-tight wrap-normal lg:text-2xl @3xl/cp:text-3xl"
                : "truncate text-base leading-6 tracking-normal lg:text-base @max-lg/cp:text-sm",
            )}
          >
            {current}
          </Title>
        </Li>
      </Ol>
    </Nav>
  );
}

export interface ControlPanelPage {
  currentPage: number;
  pageSizeApplied: number;
  total: number;
}

interface PagerRange {
  from: number;
  to: number;
  total: number;
  onPrevious?: () => void;
  onNext?: () => void;
}

type PagerBounds =
  | PagerRange
  | {
      paging: ControlPanelPage;
      rowCount: number;
      onPage: (page: number) => void;
    };

/** Pager showing a localized range and previous and next buttons. */
export function ControlPanelPager({
  locale,
  disabled,
  ...bounds
}: {
  locale: CountryLanguage;
  disabled?: boolean;
} & PagerBounds): JSX.Element | null {
  const { from, to, total, onPrevious, onNext } =
    "paging" in bounds
      ? numberedPagerBounds(bounds.paging, bounds.rowCount, bounds.onPage)
      : bounds;
  const { t } = scopedTranslation.scopedT(locale);
  if (total <= 0) {
    return null;
  }
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  const label =
    from === to
      ? t("pagerSingle", {
          from: number.format(from),
          total: number.format(total),
        })
      : t("pager", {
          from: number.format(from),
          to: number.format(to),
          total: number.format(total),
        });
  return (
    <Div className="flex shrink-0 flex-row items-center gap-1.5">
      <Span
        className="text-sm whitespace-nowrap tabular-nums text-foreground"
        {...{ "aria-live": "polite" }}
      >
        {label}
      </Span>
      <Div className="inline-flex flex-row overflow-hidden rounded-md border bg-background">
        <Button
          type="button"
          variant="ghost"
          size="unset"
          className="size-8 rounded-none p-0 @max-lg/cp:size-10"
          aria-label={t("previous")}
          disabled={disabled || !onPrevious}
          onClick={onPrevious}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="unset"
          className="size-8 rounded-none border-s p-0 @max-lg/cp:size-10"
          aria-label={t("next")}
          disabled={disabled || !onNext}
          onClick={onNext}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </Div>
    </Div>
  );
}

function numberedPagerBounds(
  { currentPage, pageSizeApplied, total }: ControlPanelPage,
  rowCount: number,
  onPage: (page: number) => void,
): PagerRange {
  const { page, startItem, endItem, canGoPrevious, canGoNext } =
    computePaginationBounds({
      page: currentPage,
      limit: pageSizeApplied,
      totalCount: total,
      pageCount: Math.ceil(total / pageSizeApplied),
    });
  return {
    from: startItem,
    to: Math.min(endItem, startItem + rowCount - 1),
    total,
    onPrevious: canGoPrevious ? () => onPage(page - 1) : undefined,
    onNext: canGoNext ? () => onPage(page + 1) : undefined,
  };
}

/** Icon button group: one button per view the definition supports. */
export function ControlPanelViewSwitcher({
  locale,
  modes,
  active,
  onChange,
}: {
  locale: CountryLanguage;
  modes: readonly ControlPanelViewMode[];
  active: ControlPanelViewMode;
  onChange: (mode: ControlPanelViewMode) => void;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  if (modes.length < 2) {
    return null;
  }
  return (
    <Div className="inline-flex shrink-0 flex-row gap-0.5 rounded-md border bg-background p-0.5">
      {modes.map((mode) => {
        const Icon = viewIcons[mode];
        const label = t(`view.${mode}`);
        return (
          <Button
            key={mode}
            type="button"
            variant="ghost"
            size="unset"
            title={label}
            aria-label={label}
            aria-pressed={mode === active}
            data-view-mode={mode}
            className={cn(
              "size-7 rounded p-0 text-muted-foreground @max-lg/cp:size-9",
              mode === active &&
                "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary",
            )}
            onClick={() => onChange(mode)}
          >
            <Icon className="size-4" aria-hidden="true" />
          </Button>
        );
      })}
    </Div>
  );
}

export interface ControlPanelSelectionAction {
  id: string;
  label: string;
  run: () => void;
  /** Muted hint after the label, e.g. how many selected records it applies to. */
  detail?: string;
  disabled?: boolean;
  /** The one step a selection in this list is made for. */
  primary?: boolean;
}

/** What is selected, what it adds up to and what can be done with it. */
export function ControlPanelSelection({
  locale,
  count,
  onClear,
  actions,
  bulk,
  bulkLabel,
  selectAll,
  sums,
}: {
  locale: CountryLanguage;
  count: number;
  onClear: () => void;
  /** Record actions: the first two show as buttons, the rest in the menu. */
  actions: readonly ControlPanelSelectionAction[];
  /** Actions on the whole selection (export, server actions), in the menu. */
  bulk?: readonly ControlPanelSelectionAction[];
  /** Menu button label; "Actions" by default. */
  bulkLabel?: string;
  /** Offered while only part of the page is selected. */
  selectAll?: { label: string; run: () => void };
  /** What the selected records add up to, one entry per summed column. */
  sums?: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  const overflow = actions.slice(2);
  const menu = bulk ?? [];
  const item = (action: ControlPanelSelectionAction): JSX.Element => (
    <DropdownMenuItem
      key={action.id}
      onSelect={action.run}
      disabled={action.disabled}
      className="justify-between gap-4"
    >
      <Span className="min-w-0 truncate">{action.label}</Span>
      {action.detail && (
        <Span className="shrink-0 text-xs tabular-nums text-muted-foreground">
          {action.detail}
        </Span>
      )}
    </DropdownMenuItem>
  );
  return (
    <Div
      className="flex min-w-0 flex-row flex-wrap items-center gap-2"
      data-control-panel-selection=""
    >
      <Div className="inline-flex h-8 flex-row items-center gap-1 rounded-md border border-primary/40 bg-primary/10 ps-3 text-sm font-medium text-primary @max-lg/rw:h-10">
        <Span {...{ "aria-live": "polite" }}>
          {t("selected", { count: number.format(count) })}
        </Span>
        <Button
          type="button"
          variant="ghost"
          size="unset"
          className="size-8 p-0 text-primary hover:bg-primary/15 hover:text-primary @max-lg/rw:size-10"
          aria-label={t("clearSelection")}
          onClick={onClear}
        >
          <X className="size-3.5" aria-hidden="true" />
        </Button>
      </Div>
      {sums}
      {selectAll && (
        <Button
          type="button"
          variant="link"
          size="unset"
          className="h-8 px-1 text-sm @max-lg/rw:h-10"
          onClick={selectAll.run}
        >
          {selectAll.label}
        </Button>
      )}
      {actions.slice(0, 2).map((action) => (
        <Button
          key={action.id}
          type="button"
          variant={action.primary ? "default" : "outline"}
          size="unset"
          className="h-8 max-w-64 px-3 text-sm @max-lg/rw:h-10"
          title={action.label}
          onClick={action.run}
          disabled={action.disabled}
        >
          <Span className="min-w-0 truncate">{action.label}</Span>
        </Button>
      ))}
      {(overflow.length > 0 || menu.length > 0) && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="unset"
              className="h-8 gap-1.5 px-3 text-sm @max-lg/rw:h-10"
              data-control-panel-actions=""
            >
              <Settings className="size-3.5" aria-hidden="true" />
              {bulkLabel ?? t("actions")}
              <ChevronDown className="size-3.5" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-56 max-w-80">
            {overflow.map(item)}
            {overflow.length > 0 && menu.length > 0 && (
              <DropdownMenuSeparator />
            )}
            {menu.map(item)}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </Div>
  );
}

export interface ControlPanelProps {
  locale: CountryLanguage;
  title: string;
  /** The page shows this title as its own h1, so here it is plain text. */
  titleBelow?: boolean;
  /** The "New" button or the record's main action. */
  primary?: ReactNode;
  /** Secondary buttons next to the breadcrumbs (gear menu, import, export). */
  actions?: ReactNode;
  /** Search box or selection bar. */
  center?: ReactNode;
  /** Pager, view switcher, status bar. */
  end?: ReactNode;
  /** Muted line under the main row (counts, scope). */
  caption?: ReactNode;
  /** Second row (record status bar, action buttons). */
  below?: ReactNode;
  className?: string;
}

/**
 * The page's control panel. Inside a /tools page frame it renders nothing
 * itself: its parts go into the frame's single panel, so a page never shows
 * two headers. Outside a frame (embedded pages) it renders inline.
 */
export function ControlPanel(props: ControlPanelProps): JSX.Element {
  const frame = useToolPageFrame();
  return frame ? (
    <FramedControlPanel frame={frame} {...props} />
  ) : (
    <ControlPanelView {...props} />
  );
}

function FramedControlPanel({
  frame,
  title,
  primary,
  actions,
  center,
  end,
  caption,
  below,
}: ControlPanelProps & { frame: ToolPageFrame }): JSX.Element {
  const { setTitle, slots } = frame;
  useEffect(() => {
    setTitle(title);
    return (): void => setTitle(undefined);
  }, [setTitle, title]);
  return (
    <>
      <SlotPortal target={slots.primary}>{primary}</SlotPortal>
      <SlotPortal target={slots.actions}>{actions}</SlotPortal>
      <SlotPortal target={slots.center}>{center}</SlotPortal>
      <SlotPortal target={slots.end}>{end}</SlotPortal>
      <SlotPortal target={slots.caption}>{caption}</SlotPortal>
      <SlotPortal target={slots.below}>{below}</SlotPortal>
    </>
  );
}

/**
 * Odoo's control panel layout: primary button and breadcrumbs left, search
 * (or the selection bar) in the middle, pager and view switcher right. On
 * narrow screens the search drops to its own full-width row.
 */
export function ControlPanelView({
  locale,
  title,
  primary,
  actions,
  center,
  end,
  caption,
  below,
  className,
  titleBelow,
  page = false,
}: ControlPanelProps & { page?: boolean }): JSX.Element {
  const hostActions = useToolTrail()?.actions;
  const hostMenu = hostActions?.length ? (
    <ControlPanelActionsMenu locale={locale} actions={hostActions} host />
  ) : null;
  const showWhenFilled = "[&:not(:has(>:not([data-slot-host]:empty)))]:hidden";
  if (page) {
    return (
      <Div
        data-control-panel=""
        className={cn(
          "@container/cp flex min-w-0 flex-col gap-2 bg-background px-3 py-2 @3xl/cp:gap-3 @3xl/cp:px-4 @3xl/cp:py-3",
          className,
        )}
      >
        <Div className="group/page-actions flex min-w-0 flex-wrap items-center gap-2 @max-3xl/cp:[&:not(:has([data-slot-host]:not(:empty)))>[data-control-panel-breadcrumbs]]:basis-0">
          <ControlPanelBreadcrumbs
            locale={locale}
            current={title}
            titleBelow={titleBelow}
            page
            // Keep the menu next to the record name at narrow widths.
            className="min-w-[min(100%,11rem)] grow basis-[min-content] @3xl/cp:me-2"
          />
          {hostMenu && (
            <Div className="flex shrink-0 items-center gap-2 group-has-[[data-control-panel-page-actions]]/page-actions:hidden @3xl/cp:order-1">
              {hostMenu}
            </Div>
          )}
          <Div
            className={cn(
              "flex min-w-0 flex-wrap items-center gap-2",
              showWhenFilled,
            )}
          >
            {actions}
          </Div>
          <Div
            className={cn(
              "flex min-w-0 flex-wrap items-center gap-2 @max-3xl/cp:basis-full @3xl/cp:order-2",
              showWhenFilled,
            )}
          >
            {primary}
          </Div>
        </Div>
        {caption && (
          <Div
            className={cn(
              "min-w-0 text-sm text-muted-foreground",
              showWhenFilled,
            )}
          >
            {caption}
          </Div>
        )}
        <Div className="flex min-w-0 flex-row flex-wrap items-center gap-2 empty:hidden [&:not(:has(>div>:not([data-slot-host]:empty)))]:hidden @3xl/cp:flex-nowrap">
          {center && (
            <Div
              // The views move up beside a search that stays readable.
              className={cn(
                "min-w-0 flex-[1_1_11rem] @3xl/cp:max-w-xl @3xl/cp:flex-[1_1_100%]",
                showWhenFilled,
              )}
            >
              {center}
            </Div>
          )}
          {end && (
            <Div
              className={cn(
                "flex min-w-0 flex-wrap @3xl/cp:ms-auto",
                showWhenFilled,
              )}
            >
              {end}
            </Div>
          )}
        </Div>
        {below}
      </Div>
    );
  }
  return (
    <Div
      data-control-panel=""
      className={cn(
        "@container/cp flex min-w-0 flex-col gap-2 bg-background px-3 pt-2.5 pb-2 @3xl/cp:px-4",
        className,
      )}
    >
      <Div className="group/page-actions flex min-w-0 flex-row flex-wrap items-center gap-x-3 gap-y-2 @4xl/cp:flex-nowrap">
        <Div className="flex min-w-[min(100%,11rem)] flex-1 flex-row flex-wrap items-center gap-2 @4xl/cp:min-w-0 @4xl/cp:basis-0 @4xl/cp:flex-nowrap">
          {primary}
          {/* The title keeps room on phones; the buttons wrap below it. */}
          <ControlPanelBreadcrumbs
            locale={locale}
            current={title}
            titleBelow={titleBelow}
            className="min-w-[min(100%,9rem)] flex-1 @4xl/cp:min-w-0 @4xl/cp:flex-initial"
          />
          {(actions || hostActions) && (
            <Div className="flex min-w-0 flex-row flex-wrap items-center gap-1 [&:not(:has(>:not([data-slot-host]:empty)))]:hidden">
              {actions}
              <Div className="empty:hidden group-has-[[data-control-panel-page-actions]]/page-actions:hidden">
                {hostMenu}
              </Div>
            </Div>
          )}
        </Div>
        {center && (
          <Div className="order-last w-full min-w-0 [&:not(:has(>:not([data-slot-host]:empty)))]:hidden @4xl/cp:order-none @4xl/cp:w-auto @4xl/cp:max-w-xl @4xl/cp:flex-[1.4] @4xl/cp:basis-0">
            {center}
          </Div>
        )}
        {end && (
          <Div className="ms-auto flex shrink-0 flex-row items-center justify-end gap-2 [&:not(:has(>:not([data-slot-host]:empty)))]:hidden @4xl/cp:flex-1 @4xl/cp:basis-0">
            {end}
          </Div>
        )}
      </Div>
      {caption && (
        <Div className="min-w-0 text-sm text-muted-foreground [&:not(:has(>:not([data-slot-host]:empty)))]:hidden">
          {caption}
        </Div>
      )}
      {below}
    </Div>
  );
}

/**
 * Odoo's gear menu next to the breadcrumb: secondary page actions (imports,
 * reviews, reports) that should not compete with the primary button.
 */
export function ControlPanelActionsMenu({
  locale,
  actions,
  labelled = false,
  label,
  host = false,
}: {
  locale: CountryLanguage;
  actions: readonly ControlPanelPageAction[];
  host?: boolean;
  /** Say "Actions" on the button: for pages whose main work lives in here. */
  labelled?: boolean;
  label?: string;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const hostActions = useToolTrail()?.actions;
  if (actions.length === 0) {
    return null;
  }
  const [soleAction] = actions;
  if (host && actions.length === 1 && soleAction?.id === "pin-tool") {
    return (
      <Button
        type="button"
        variant="ghost"
        size="unset"
        className="size-8 p-0 text-muted-foreground @max-lg/cp:size-10"
        aria-label={soleAction.label}
        title={soleAction.label}
        disabled={soleAction.disabled}
        onClick={soleAction.run}
      >
        <Pin className="size-4" aria-hidden="true" />
      </Button>
    );
  }
  const menuActions = host ? actions : [...actions, ...(hostActions ?? [])];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {labelled || label ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-control-panel-page-actions={host ? undefined : ""}
          >
            {label ?? t("actions")}
            <ChevronDown className="ms-1 size-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="unset"
            className="size-8 p-0 text-muted-foreground @max-lg/cp:size-10"
            aria-label={t("actions")}
            title={t("actions")}
            data-control-panel-page-actions={host ? undefined : ""}
          >
            <Settings className="size-4" aria-hidden="true" />
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-56 max-w-80">
        {menuActions.map((action) => (
          <DropdownMenuItem
            key={action.id}
            onSelect={action.run}
            disabled={action.disabled}
          >
            <Span className="min-w-0 truncate">{action.label}</Span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Odoo's primary "New" button. */
export function ControlPanelNewButton({
  locale,
  label,
  onClick,
  disabled,
}: {
  locale: CountryLanguage;
  label?: string;
  onClick: () => void;
  disabled?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Button
      type="button"
      size="unset"
      className="h-8 shrink-0 px-3 text-sm @max-lg/cp:h-10"
      disabled={disabled}
      onClick={onClick}
      data-control-panel-new=""
    >
      {label ?? t("new")}
    </Button>
  );
}
