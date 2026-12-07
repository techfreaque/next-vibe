"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "next-vibe/ui/components/breadcrumb";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { ArrowLeft } from "next-vibe/ui/components/icons/ArrowLeft";
import { Building } from "next-vibe/ui/components/icons/Building";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { CircleUserRound } from "next-vibe/ui/components/icons/CircleUserRound";
import { Inbox } from "next-vibe/ui/components/icons/Inbox";
import { Library } from "next-vibe/ui/components/icons/Library";
import { MoreHorizontal } from "next-vibe/ui/components/icons/MoreHorizontal";
import { Search } from "next-vibe/ui/components/icons/Search";
import { ExternalLink } from "next-vibe/ui/components/link";
import { Main } from "next-vibe/ui/components/main";
import { Nav } from "next-vibe/ui/components/nav";
import { Span } from "next-vibe/ui/components/span";
import { getElementById } from "next-vibe/ui/lib/dom";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Fragment, type JSX, type ReactNode, useEffect, useRef } from "react";

import { Logo } from "@/_pages/_components/logo";
import type { WorkspaceCompany } from "@/companies/_shared/workspace-company";

import { scopedTranslation } from "./i18n";
import {
  ToolsScopeCaption,
  type ToolsScopeCaptionProps,
} from "./scope-caption";

interface ToolsShellProps {
  locale: CountryLanguage;
  location: "today" | "library" | "you" | "tool";
  toolPlace?: "library" | "you";
  title?: string;
  contextCaption: string;
  scopeCaption?: Omit<ToolsScopeCaptionProps, "locale">;
  todayCount?: number;
  navigationKey?: string;
  hydrated: boolean;
  company?: WorkspaceCompany;
  companyLabel?: string;
  companyFixed?: boolean;
  searchOpen: boolean;
  searchPlaceholder?: string;
  searchControl?: ReactNode;
  onToday?: () => void;
  onLibrary: () => void;
  onYou: () => void;
  onSearch?: () => void;
  youMenu: ReactNode;
  children: ReactNode;
  overlay?: ReactNode;
}

function ToolsMenu({
  menu,
  trigger,
}: {
  menu: ReactNode;
  trigger: JSX.Element;
}): JSX.Element {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="max-h-[70dvh] w-64 max-w-[calc(100vw-2rem)] overflow-y-auto"
      >
        {menu}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ToolsShell({
  locale,
  location,
  toolPlace,
  title,
  contextCaption,
  scopeCaption,
  todayCount,
  navigationKey,
  hydrated,
  company,
  companyLabel,
  companyFixed,
  searchOpen,
  searchPlaceholder,
  searchControl,
  onToday,
  onLibrary,
  onSearch,
  onYou,
  youMenu,
  children,
  overlay,
}: ToolsShellProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const previousNavigation = useRef(navigationKey);
  const contentId = "tools-main-content";
  useEffect(() => {
    if (
      !hydrated ||
      !navigationKey ||
      navigationKey === previousNavigation.current
    ) {
      return;
    }
    previousNavigation.current = navigationKey;
    if (!searchOpen) {
      getElementById(contentId)?.focus();
    }
  }, [hydrated, navigationKey, searchOpen]);
  const places = [
    { place: "today", Icon: Inbox, open: onToday },
    { place: "search", Icon: Search, open: onSearch },
    { place: "library", Icon: Library, open: onLibrary },
    { place: "you", Icon: CircleUserRound, open: onYou },
  ] as const;
  const activePlace = searchOpen
    ? "search"
    : location === "tool"
      ? (toolPlace ?? "library")
      : location;
  const navButton = (
    { place, Icon, open }: (typeof places)[number],
    mobile = false,
  ): JSX.Element => {
    const current =
      activePlace === place
        ? location === "tool" && place === activePlace
          ? "true"
          : "page"
        : undefined;
    return (
      <Button
        key={place}
        type="button"
        variant="ghost"
        size="sm"
        disabled={!hydrated || !open}
        aria-current={current}
        aria-label={t(place === "you" ? "youDestination" : place)}
        aria-haspopup={
          place === "search" && !searchControl ? "dialog" : undefined
        }
        aria-expanded={
          place === "search" && !searchControl ? searchOpen : undefined
        }
        onClick={open}
        className={cn(
          "relative min-w-0 gap-2 text-muted-foreground",
          mobile
            ? "h-16 flex-col justify-center gap-1 rounded-none border-t-2 border-transparent px-1 text-[11px] leading-tight"
            : "h-9 shrink-0 px-3 text-sm",
          current &&
            (mobile
              ? "border-primary bg-primary/5 text-primary"
              : "bg-accent text-accent-foreground"),
        )}
      >
        <Icon
          className={mobile ? "size-[18px] shrink-0" : "size-4 shrink-0"}
          aria-hidden="true"
        />
        <Span className="max-w-full truncate">
          {t(place === "you" ? "youDestination" : place)}
        </Span>
        {place === "today" && todayCount !== undefined && todayCount > 0 && (
          <Span
            className={cn(
              "rounded-full bg-primary px-1.5 text-[10px] font-semibold leading-4 text-primary-foreground tabular-nums",
              mobile && "absolute start-[calc(50%+0.35rem)] top-1",
            )}
          >
            {todayCount}
          </Span>
        )}
      </Button>
    );
  };
  const companyChip = company && (
    <>
      <Building
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      <Span className="min-w-0 truncate">{company.name}</Span>
      {company.currency && (
        <Span className="hidden shrink-0 text-xs text-muted-foreground lg:inline">
          {company.currency}
        </Span>
      )}
    </>
  );

  return (
    <Div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background">
      <ExternalLink
        href={`#${contentId}`}
        onClick={() => getElementById(contentId)?.focus()}
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-3 focus:font-medium focus:ring-2 focus:ring-ring"
      >
        {t("skipToContent")}
      </ExternalLink>
      <Div
        id="admin-tools-toolbar"
        data-admin-ready={hydrated ? "true" : undefined}
        className="relative z-30 shrink-0 border-b bg-background"
      >
        <Div className="flex min-h-14 min-w-0 flex-wrap items-center gap-x-3 px-4 lg:flex-nowrap lg:gap-4 lg:px-6">
          <Logo
            locale={locale}
            size="h-7"
            linkClassName="[&>span]:hidden lg:[&>span]:inline"
            disabled
          />
          <Div className="min-w-0 flex-1 lg:hidden">
            <Span className="block truncate text-[15px] font-semibold">
              {title ??
                t(activePlace === "you" ? "youDestination" : activePlace)}
            </Span>
            <Span className="block truncate text-[11px] leading-4 text-muted-foreground">
              {contextCaption}
            </Span>
          </Div>
          <Nav
            aria-label={t("navigation")}
            className="hidden shrink-0 items-center gap-1 lg:flex"
          >
            {navButton(places[0])}
            {navButton(places[2])}
          </Nav>
          <Div
            className={cn(
              "order-last w-full min-w-0 lg:order-none lg:block lg:max-w-[32.5rem] lg:flex-1",
              searchControl
                ? "basis-full pb-2 lg:basis-auto lg:pb-0"
                : "hidden",
            )}
          >
            {searchControl ?? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!hydrated || !onSearch}
                aria-label={t("search")}
                aria-haspopup="dialog"
                aria-expanded={searchOpen}
                onClick={onSearch}
                className="h-9 w-full min-w-0 justify-start gap-2 border-border bg-muted/35 px-3 text-start font-normal text-muted-foreground"
              >
                <Search className="size-4 shrink-0" aria-hidden="true" />
                <Span className="min-w-0 flex-1 truncate">
                  {searchPlaceholder ?? t("searchPlaceholder")}
                </Span>
                <Span
                  aria-hidden="true"
                  className="hidden shrink-0 rounded border bg-background px-1.5 text-[11px] xl:inline"
                >
                  {t("searchShortcut")}
                </Span>
              </Button>
            )}
          </Div>
          <Div className="ms-auto flex min-w-0 shrink-0 items-center gap-2">
            {companyChip &&
              (companyFixed ? (
                <Span className="inline-flex min-w-0 max-w-36 items-center gap-1.5 rounded-md border px-2 py-1 text-xs sm:max-w-48 lg:max-w-56">
                  {companyChip}
                </Span>
              ) : (
                <ToolsMenu
                  menu={youMenu}
                  trigger={
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!hydrated}
                      className="h-9 min-w-0 max-w-36 gap-1.5 px-2 sm:max-w-48 lg:max-w-56"
                      aria-label={companyLabel ?? t("company")}
                    >
                      {companyChip}
                      <ChevronDown
                        className="size-3.5 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </Button>
                  }
                />
              ))}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={!hydrated}
              aria-current={
                activePlace === "you"
                  ? location === "tool"
                    ? "true"
                    : "page"
                  : undefined
              }
              aria-label={t("youDestination")}
              onClick={onYou}
              className="hidden h-10 min-w-0 items-center gap-2 px-2.5 text-start lg:inline-flex aria-[current=page]:bg-accent aria-[current=true]:bg-accent"
            >
              <CircleUserRound
                className="size-7 shrink-0 rounded-full bg-primary/10 p-1.5 text-primary"
                aria-hidden="true"
              />
              <Span className="min-w-0">
                <Span className="block leading-4">{t("youDestination")}</Span>
                <Span className="block max-w-64 truncate text-[11px] font-normal leading-4 text-muted-foreground">
                  {contextCaption}
                </Span>
              </Span>
            </Button>
            <ToolsMenu
              menu={youMenu}
              trigger={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={!hydrated}
                  aria-label={t("you")}
                  className="size-9 shrink-0 text-muted-foreground"
                >
                  <MoreHorizontal className="size-5" aria-hidden="true" />
                </Button>
              }
            />
          </Div>
        </Div>
        {scopeCaption && (
          <ToolsScopeCaption
            {...scopeCaption}
            locale={locale}
            className="border-t bg-muted/15 px-4 py-1.5 lg:px-6"
          />
        )}
        <Nav
          aria-label={t("navigation")}
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t bg-background pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          {places.map((place) => navButton(place, true))}
        </Nav>
      </Div>
      <Main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto pb-[calc(4rem+env(safe-area-inset-bottom))] focus:outline-none focus-visible:outline-none lg:pb-0">
        <Div
          id={contentId}
          tabIndex={-1}
          className="flex min-h-full min-w-0 flex-1 flex-col focus:outline-none focus-visible:outline-none"
        >
          {children}
        </Div>
      </Main>
      {overlay}
    </Div>
  );
}

interface ToolsBreadcrumb {
  id: string;
  label: string;
  onClick?: () => void;
}

export function ToolsBreadcrumbs({
  label,
  trail,
  back,
  actions,
}: {
  label: string;
  trail: readonly ToolsBreadcrumb[];
  back?: { label: string; onClick: () => void; showLabel?: boolean };
  actions?: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 items-center gap-1.5 border-b bg-background px-3 py-1 sm:gap-2 sm:px-6">
      {back &&
        (back.showLabel ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 shrink-0 gap-1.5 px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
            onClick={back.onClick}
          >
            <ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />
            {back.label}
          </Button>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={back.label}
            className="size-8 shrink-0 text-muted-foreground hover:text-foreground"
            onClick={back.onClick}
          >
            <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
          </Button>
        ))}
      <Nav aria-label={label} className="min-w-0 flex-1 overflow-hidden">
        <BreadcrumbList className="m-0 flex-nowrap list-none items-center gap-1 overflow-hidden p-0 text-xs sm:text-sm">
          {trail.map(({ id, label: step, onClick }, index) => {
            const hideOnPhone = trail.length >= 3 && index === 0;
            const hideSeparatorOnPhone = trail.length >= 3 && index === 1;
            const isCurrent = !onClick;
            return (
              <Fragment key={id}>
                {index > 0 && (
                  <BreadcrumbSeparator
                    className={
                      hideSeparatorOnPhone
                        ? "hidden shrink-0 sm:inline-flex"
                        : "shrink-0"
                    }
                  />
                )}
                <BreadcrumbItem
                  className={cn(
                    "min-w-0",
                    hideOnPhone && "hidden sm:inline-flex",
                    !isCurrent && "shrink-0",
                  )}
                >
                  {onClick ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={onClick}
                      className="h-8 max-w-36 truncate px-1.5 text-xs font-normal text-muted-foreground hover:text-foreground sm:max-w-none sm:px-2 sm:text-sm"
                    >
                      {step}
                    </Button>
                  ) : (
                    <BreadcrumbPage className="truncate px-1.5 py-1 text-xs font-medium sm:px-2 sm:text-sm">
                      {step}
                    </BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </Fragment>
            );
          })}
        </BreadcrumbList>
      </Nav>
      {actions && (
        <Div className="ml-auto flex shrink-0 items-center gap-1.5">
          {actions}
        </Div>
      )}
    </Div>
  );
}
