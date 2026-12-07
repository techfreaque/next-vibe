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
      ? "library"
      : location;
  const navButton = (
    { place, Icon, open }: (typeof places)[number],
    mobile = false,
  ): JSX.Element => {
    const current =
      activePlace === place
        ? location === "tool" && place === "library"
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
                  {t("searchPlaceholder")}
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
                <Span className="inline-flex min-w-0 max-w-24 items-center gap-1.5 rounded-md border px-2 py-1 text-xs sm:max-w-44 lg:max-w-52">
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
                      className="h-9 min-w-0 max-w-24 gap-1.5 px-2 sm:max-w-44 lg:max-w-52"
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
              aria-current={activePlace === "you" ? "page" : undefined}
              aria-label={t("youDestination")}
              onClick={onYou}
              className="hidden h-10 min-w-0 items-center gap-2 px-2.5 text-start lg:inline-flex aria-[current=page]:bg-accent"
            >
              <CircleUserRound
                className="size-7 shrink-0 rounded-full bg-primary/10 p-1.5 text-primary"
                aria-hidden="true"
              />
              <Span className="min-w-0">
                <Span className="block leading-4">{t("youDestination")}</Span>
                <Span className="block max-w-40 truncate text-[11px] font-normal leading-4 text-muted-foreground">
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
      <Main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        <Div
          id={contentId}
          tabIndex={-1}
          className="flex min-h-full min-w-0 flex-1 flex-col focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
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
  back?: { label: string; onClick: () => void };
  actions?: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-wrap items-center gap-x-3 border-b px-3 py-1 sm:px-7">
      {back && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-11 gap-1.5"
          onClick={back.onClick}
        >
          <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
          {back.label}
        </Button>
      )}
      <Nav aria-label={label} className="min-w-0">
        <BreadcrumbList className="m-0 list-none gap-1 p-0 sm:gap-1">
          {trail.map(({ id, label: step, onClick }, index) => (
            <Fragment key={id}>
              {index > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem className="min-w-0">
                {onClick ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={onClick}
                    className="h-auto min-h-11 min-w-0 whitespace-normal px-2 text-start font-normal"
                  >
                    {step}
                  </Button>
                ) : (
                  <BreadcrumbPage className="hyphens-auto break-words px-2 py-1 font-medium">
                    {step}
                  </BreadcrumbPage>
                )}
              </BreadcrumbItem>
            </Fragment>
          ))}
        </BreadcrumbList>
      </Nav>
      {actions && (
        <Div className="ml-auto flex min-w-0 flex-wrap items-center gap-2">
          {actions}
        </Div>
      )}
    </Div>
  );
}
