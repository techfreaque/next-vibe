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

interface ToolsShellProps {
  locale: CountryLanguage;
  location: "today" | "library" | "tool";
  navigationKey?: string;
  hydrated: boolean;
  company?: WorkspaceCompany;
  companyLabel?: string;
  companyFixed?: boolean;
  searchOpen: boolean;
  searchControl?: ReactNode;
  onToday?: () => void;
  onLibrary: () => void;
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
  const navButton = (
    place: "today" | "library",
    open: () => void,
  ): JSX.Element => {
    const current =
      location === place
        ? "page"
        : place === "library" && location === "tool"
          ? "true"
          : undefined;
    return (
      <Button
        type="button"
        variant={current ? "secondary" : "ghost"}
        size="sm"
        disabled={!hydrated}
        aria-current={current}
        onClick={open}
        className={cn("min-h-11 px-2.5", !current && "text-muted-foreground")}
      >
        {t(place)}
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
        <Span className="hidden shrink-0 text-xs text-muted-foreground xl:inline">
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
        className="relative z-10 grid min-w-0 shrink-0 grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-x-2 gap-y-1.5 border-b bg-background px-3 py-2 md:grid-cols-[auto_auto_auto_minmax(0,1fr)] md:gap-x-4 md:px-6"
      >
        <Logo
          locale={locale}
          size="h-7"
          linkClassName="[&>span]:hidden sm:[&>span]:inline"
          disabled
        />
        <Nav
          aria-label={t("navigation")}
          className="flex shrink-0 items-center gap-1"
        >
          {navButton("library", onLibrary)}
          {onToday && navButton("today", onToday)}
        </Nav>
        <Div className="flex min-w-0 items-center justify-end gap-1 md:gap-2">
          {companyChip &&
            (companyFixed ? (
              <Span className="inline-flex min-w-0 max-w-48 items-center gap-1.5 rounded-md border px-2 py-1 text-xs md:py-2 md:text-sm">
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
                    className="min-h-11 min-w-0 max-w-48 gap-1.5 px-2"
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
          <ToolsMenu
            menu={youMenu}
            trigger={
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={!hydrated}
                aria-label={t("you")}
                className="min-h-11 min-w-11 shrink-0 gap-2 px-2"
              >
                <CircleUserRound
                  className="size-5 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </Button>
            }
          />
        </Div>
        <Div className="col-span-3 w-full min-w-0 md:col-span-1 md:max-w-xl md:justify-self-end">
          {searchControl ?? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!hydrated || !onSearch}
              aria-haspopup="dialog"
              aria-expanded={searchOpen}
              onClick={onSearch}
              className="h-11 w-full min-w-0 justify-start gap-2 border-border bg-muted/50 px-3 text-start font-normal text-muted-foreground"
            >
              <Search className="size-4 shrink-0" aria-hidden="true" />
              <Span className="min-w-0 flex-1 truncate">{t("search")}</Span>
              <Span
                aria-hidden="true"
                className="hidden shrink-0 rounded border bg-background px-1.5 py-0.5 text-xs lg:inline"
              >
                {t("searchShortcut")}
              </Span>
            </Button>
          )}
        </Div>
      </Div>
      <Main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto pb-[env(safe-area-inset-bottom)]">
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
