"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { Building } from "next-vibe/ui/components/icons/Building";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { CircleUserRound } from "next-vibe/ui/components/icons/CircleUserRound";
import { Grip } from "next-vibe/ui/components/icons/Grip";
import { Menu } from "next-vibe/ui/components/icons/Menu";
import { Search } from "next-vibe/ui/components/icons/Search";
import { ExternalLink, Link } from "next-vibe/ui/components/link";
import { Main } from "next-vibe/ui/components/main";
import { Nav } from "next-vibe/ui/components/nav";
import { Span } from "next-vibe/ui/components/span";
import { useScrollReturn } from "next-vibe/ui/hooks/use-scroll-return";
import { getElementById } from "next-vibe/ui/lib/dom";
import { AddressStateContext } from "next-vibe/unified-ui/_shared/address-state-context";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";
import { Fragment, type JSX, type ReactNode, useEffect, useRef } from "react";

import type { WorkspaceCompany } from "@/companies/_shared/workspace-company";

import { appGlyphTone } from "./app-tones";
import { scopedTranslation } from "./i18n";

export interface ToolsShellMenuItem {
  id: string;
  label: string;
  active: boolean;
  /** Heading of the item's group inside the dropdown, if the menu has groups. */
  group?: string;
  href: string;
  onSelect: () => void;
}

/** A group heading shows above the first item of each new group. */
function startsGroup(
  items: readonly ToolsShellMenuItem[],
  index: number,
): string | undefined {
  const group = items[index]?.group;
  return group !== undefined && group !== items[index - 1]?.group
    ? group
    : undefined;
}

function MenuGroupHeading({
  label,
  first,
}: {
  label: string;
  first: boolean;
}): JSX.Element {
  return (
    <>
      {!first && <DropdownMenuSeparator />}
      <DropdownMenuLabel className="px-2 pb-1 pt-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </DropdownMenuLabel>
    </>
  );
}

/** One top-bar menu of the open app (a subcategory of its category.ts). */
export interface ToolsShellMenu {
  id: string;
  label: string;
  active: boolean;
  items: readonly ToolsShellMenuItem[];
}

export interface ToolsShellApp {
  /** Category key; picks the app's colour. */
  key: string;
  label: string;
  icon: IconKey;
  href: string;
  onOpen: () => void;
  menus: readonly ToolsShellMenu[];
}

interface ToolsShellProps {
  locale: CountryLanguage;
  /** The launcher grid is showing. */
  home: boolean;
  homeHref: string;
  onHome?: () => void;
  /** The app that owns the open page: its name and menus fill the top bar. */
  app?: ToolsShellApp;
  /** Main heading on pages without an app (account, search results). */
  title?: string;
  contextCaption: string;
  navigationKey?: string;
  hydrated: boolean;
  company?: WorkspaceCompany;
  companyLabel?: string;
  companyFixed?: boolean;
  searchOpen: boolean;
  searchPlaceholder?: string;
  searchControl?: ReactNode;
  onSearch?: () => void;
  youMenu: ReactNode;
  children: ReactNode;
  overlay?: ReactNode;
}

function MenuButton({ menu }: { menu: ToolsShellMenu }): JSX.Element {
  // Choosing an entry leaves the menu: focus goes on with the page it opens.
  const left = useRef(false);
  // A one-entry menu is a plain link, as in Odoo's "Sales > Orders".
  const [only] = menu.items;
  if (menu.items.length === 1 && only) {
    return (
      <Button
        asChild
        variant="ghost"
        size="unset"
        className={cn(
          "h-12 shrink-0 rounded-none px-3 text-sm leading-normal font-normal text-foreground/80 hover:bg-muted hover:text-foreground",
          only.active && "bg-muted text-foreground",
        )}
      >
        <Link
          href={only.href}
          onNavigate={only.onSelect}
          ariaCurrent={only.active ? "page" : undefined}
          dataAttributes={{ "data-tools-route": only.id }}
        >
          {menu.label}
        </Link>
      </Button>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="unset"
          data-tools-menu={menu.id}
          className={cn(
            "h-12 shrink-0 gap-1 rounded-none px-3 text-sm font-normal text-foreground/80 hover:bg-muted hover:text-foreground data-[state=open]:bg-muted",
            menu.active && "text-foreground",
          )}
        >
          {menu.label}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={0}
        className="max-h-[70dvh] min-w-52 overflow-y-auto rounded-t-none print:hidden"
        onCloseAutoFocus={(event) => {
          if (left.current) {
            event.preventDefault();
            left.current = false;
          }
        }}
      >
        {menu.items.map((item, index) => {
          const heading = startsGroup(menu.items, index);
          return (
            <Fragment key={item.id}>
              {heading !== undefined && (
                <MenuGroupHeading label={heading} first={index === 0} />
              )}
              <DropdownMenuItem
                onSelect={() => {
                  left.current = true;
                  item.onSelect();
                }}
                className={cn(
                  "text-sm",
                  item.group !== undefined && "ps-4",
                  item.active && "bg-muted font-medium",
                )}
              >
                <Span data-tools-route={item.id}>{item.label}</Span>
              </DropdownMenuItem>
            </Fragment>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * The /tools frame: one top bar like Odoo's. Left: the app launcher, the open
 * app's name and its menus (from category.ts subcategories). Right: search,
 * company and the account menu. Pages render their own control panel below.
 */
export function ToolsShell({
  locale,
  home,
  homeHref,
  onHome,
  app,
  title,
  contextCaption,
  navigationKey,
  hydrated,
  company,
  companyLabel,
  companyFixed,
  searchOpen,
  searchPlaceholder,
  searchControl,
  onSearch,
  youMenu,
  children,
  overlay,
}: ToolsShellProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const previousNavigation = useRef(navigationKey);
  const contentId = "tools-main-content";
  useScrollReturn(contentId);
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

  const homeClass = cn(
    "h-12 w-12 shrink-0 rounded-none p-0 text-foreground/70 hover:bg-muted hover:text-foreground [&_svg]:size-5",
    home && "text-primary",
  );
  const companyChip = company && (
    <>
      <Building
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      <Span className="min-w-0 truncate">{company.name}</Span>
    </>
  );

  return (
    <Div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background print:block print:overflow-visible print:bg-white print:[&_*]:text-black">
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
        className={cn(
          "relative z-30 shrink-0 border-b bg-muted/40 print:hidden",
          company && "pb-9 sm:pb-0",
        )}
      >
        <Nav
          aria-label={t("navigation")}
          className="flex h-12 min-w-0 flex-row items-center"
        >
          {onHome ? (
            <Button asChild variant="ghost" size="unset" className={homeClass}>
              <Link
                href={homeHref}
                onNavigate={onHome}
                ariaLabel={t("apps")}
                ariaCurrent={home ? "page" : undefined}
              >
                <Grip className="size-5" aria-hidden="true" />
              </Link>
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="unset"
              disabled
              aria-label={t("apps")}
              aria-current={home ? "page" : undefined}
              className={homeClass}
            >
              <Grip className="size-5" aria-hidden="true" />
            </Button>
          )}
          {app ? (
            <>
              <Button
                asChild
                variant="ghost"
                size="unset"
                className="h-12 min-w-0 shrink gap-2 rounded-none px-1 text-base leading-normal font-semibold hover:bg-muted sm:px-2 [&_svg]:size-5"
              >
                <Link href={app.href} onNavigate={app.onOpen} title={app.label}>
                  <Icon
                    icon={app.icon}
                    className={cn("size-5 shrink-0", appGlyphTone(app.key))}
                  />
                  <Span className="min-w-0 truncate">{app.label}</Span>
                </Link>
              </Button>
              {app.menus.length > 0 && (
                <>
                  <Div className="hidden min-w-0 flex-row items-center overflow-hidden lg:flex">
                    {app.menus.map((menu) => (
                      <MenuButton key={menu.id} menu={menu} />
                    ))}
                  </Div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="unset"
                        disabled={!hydrated}
                        aria-label={t("appMenu", { app: app.label })}
                        className="h-12 w-11 shrink-0 rounded-none p-0 text-foreground/70 hover:bg-muted lg:hidden [&_svg]:size-5"
                      >
                        <Menu className="size-5" aria-hidden="true" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="start"
                      className="max-h-[75dvh] w-72 max-w-[calc(100vw-1rem)] overflow-y-auto print:hidden"
                    >
                      {app.menus.map((menu, index) => (
                        <Fragment key={menu.id}>
                          {index > 0 && <DropdownMenuSeparator />}
                          <DropdownMenuLabel className="text-xs text-muted-foreground">
                            {menu.label}
                          </DropdownMenuLabel>
                          {menu.items.map((item, itemIndex) => {
                            const heading = startsGroup(menu.items, itemIndex);
                            return (
                              <Fragment key={item.id}>
                                {heading !== undefined && (
                                  <DropdownMenuLabel className="ps-4 pt-1 text-[0.7rem] font-medium uppercase tracking-wide text-muted-foreground/80">
                                    {heading}
                                  </DropdownMenuLabel>
                                )}
                                <DropdownMenuItem
                                  onSelect={item.onSelect}
                                  className={cn(
                                    "min-h-11 text-sm",
                                    item.group !== undefined && "ps-6",
                                    item.active && "bg-muted font-medium",
                                  )}
                                >
                                  <Span data-tools-route={item.id}>
                                    {item.label}
                                  </Span>
                                </DropdownMenuItem>
                              </Fragment>
                            );
                          })}
                        </Fragment>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              )}
            </>
          ) : (
            title && (
              <Span className="min-w-0 truncate px-2 text-base font-semibold">
                {title}
              </Span>
            )
          )}
          <Div className="ms-auto flex min-w-0 shrink-0 flex-row items-center gap-1 pe-2">
            {searchControl ? (
              <Div className="hidden w-72 min-w-0 md:block">
                {searchControl}
              </Div>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="unset"
                disabled={!hydrated || !onSearch}
                aria-label={t("search")}
                aria-haspopup="dialog"
                aria-expanded={searchOpen}
                onClick={onSearch}
                className="h-9 min-w-9 shrink-0 gap-2 px-2 text-sm font-normal text-muted-foreground hover:bg-muted xl:w-60 xl:justify-start xl:border xl:bg-background"
              >
                <Search className="size-4 shrink-0" aria-hidden="true" />
                <Span className="hidden min-w-0 flex-1 truncate text-start xl:inline">
                  {searchPlaceholder ?? t("searchPlaceholder")}
                </Span>
                <Span
                  aria-hidden="true"
                  className="hidden shrink-0 rounded border bg-muted px-1 text-xs xl:inline"
                >
                  {t("searchShortcut")}
                </Span>
              </Button>
            )}
            {companyChip &&
              (companyFixed ? (
                <Span
                  title={companyLabel ?? company.name}
                  className="absolute inset-x-0 top-12 inline-flex h-9 min-w-0 flex-row items-center gap-1.5 border-t px-3 text-sm sm:static sm:max-w-48 sm:border-0 sm:px-2"
                >
                  {companyChip}
                </Span>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="unset"
                      disabled={!hydrated}
                      className="absolute inset-x-0 top-12 h-9 min-w-0 justify-start gap-1.5 rounded-none border-t px-3 text-sm font-normal hover:bg-muted sm:static sm:max-w-52 sm:rounded-md sm:border-0 sm:px-2"
                      aria-label={companyLabel ?? t("company")}
                      title={companyLabel ?? company.name}
                    >
                      {companyChip}
                      <ChevronDown
                        className="ms-auto size-3.5 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="max-h-[70dvh] w-64 max-w-[calc(100vw-2rem)] overflow-y-auto print:hidden"
                  >
                    {youMenu}
                  </DropdownMenuContent>
                </DropdownMenu>
              ))}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="unset"
                  disabled={!hydrated}
                  aria-label={t("you")}
                  title={contextCaption}
                  className="size-10 shrink-0 rounded-full p-0 hover:bg-muted [&_svg]:size-8"
                >
                  <CircleUserRound
                    className="size-7 rounded-full bg-primary/10 p-1 text-primary"
                    aria-hidden="true"
                  />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="max-h-[70dvh] w-64 max-w-[calc(100vw-2rem)] overflow-y-auto print:hidden"
              >
                <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                  {contextCaption}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {youMenu}
              </DropdownMenuContent>
            </DropdownMenu>
          </Div>
        </Nav>
      </Div>
      {company && (
        <Div className="hidden px-3 pt-2 text-sm print:block">
          {companyLabel ?? company.name}
        </Div>
      )}
      <Main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto focus:outline-none focus-visible:outline-none print:block print:overflow-visible">
        <Div
          id={contentId}
          tabIndex={-1}
          className="flex min-h-full min-w-0 flex-1 flex-col focus:outline-none focus-visible:outline-none print:block"
        >
          <AddressStateContext.Provider value>
            {children}
          </AddressStateContext.Provider>
        </Div>
      </Main>
      {overlay}
    </Div>
  );
}
