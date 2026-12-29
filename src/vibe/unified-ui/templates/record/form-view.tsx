"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "next-vibe/ui/components/tabs";
import { H2, P } from "next-vibe/ui/components/typography";
import { type JSX, type ReactNode, useState } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { toIntlLocale } from "../../../core/i18n/core/language-utils";
import { cn } from "../../_shared/cn";
import { ControlPanel } from "../control-panel";
import { toolPageTokens, useToolPageFrame } from "../control-panel/context";
import { useDeclaredRecordStatusbar } from "./declared-status-context";

/**
 * The Odoo form view: control panel (breadcrumbs, primary action, record
 * menu), a second row with action buttons and the status bar, then the sheet
 * with the chatter beside it on wide screens and below it on narrow ones.
 * Without a `statusbar` it shows the one the definition declares
 * (`ui.status`); with one, the declared statusbar stays hidden.
 */
export function RecordFormView({
  locale,
  title,
  primary,
  menu,
  buttons,
  statusbar,
  chatter,
  wideBody,
  children,
}: {
  locale: CountryLanguage;
  /** Record name, shown as the current breadcrumb. */
  title: string;
  /** Main mutation, e.g. Edit. */
  primary?: ReactNode;
  /** Record menu next to the breadcrumbs (copy id, delete). */
  menu?: ReactNode;
  /** Secondary actions grouped with the record menu. */
  buttons?: ReactNode;
  statusbar?: ReactNode;
  chatter?: ReactNode;
  wideBody?: boolean;
  children: ReactNode;
}): JSX.Element {
  const declared = useDeclaredRecordStatusbar();
  const status = statusbar ?? declared;
  const actions = buttons ? (
    <Div className="flex min-w-0 flex-wrap items-center gap-2">
      {buttons}
      {menu}
    </Div>
  ) : (
    menu
  );
  return (
    <Div
      data-record-form=""
      className="@container/rf flex min-w-0 flex-1 flex-col"
    >
      <ControlPanel
        locale={locale}
        title={title}
        primary={primary}
        actions={actions}
        below={status}
      />
      <Div
        data-record-chatter={chatter ? "" : undefined}
        className={cn(
          "grid min-w-0 items-start gap-4",
          chatter &&
            !wideBody &&
            "@4xl/rf:grid-cols-[minmax(0,2fr)_minmax(17rem,1fr)]",
        )}
      >
        <Div className="min-w-0">{children}</Div>
        {chatter && (
          <Div className="min-w-0 rounded-xl border bg-card p-4 @4xl/rf:sticky @4xl/rf:top-2 @4xl/rf:max-h-[calc(100dvh-7rem)] @4xl/rf:overflow-y-auto">
            {chatter}
          </Div>
        )}
      </Div>
    </Div>
  );
}

/** The white sheet holding the record. */
export function RecordSheet({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}): JSX.Element {
  return (
    <Div
      className={cn(
        "flex w-full min-w-0 flex-col gap-5",
        toolPageTokens.sheetCard,
        className,
      )}
    >
      {children}
    </Div>
  );
}

/** Record name, a muted subtitle, badges, and the smart buttons on the right. */
export function RecordSheetTitle({
  title,
  subtitle,
  badges,
  smartButtons,
}: {
  title: string;
  subtitle?: ReactNode;
  badges?: ReactNode;
  smartButtons?: ReactNode;
}): JSX.Element | null {
  const repeatsPageTitle = useToolPageFrame()?.title === title;
  if (repeatsPageTitle && !subtitle && !badges && !smartButtons) {
    return null;
  }
  return (
    <Div className="flex min-w-0 flex-col-reverse gap-4 @4xl/rf:flex-row @4xl/rf:items-start @4xl/rf:justify-between">
      <Div className="flex min-w-0 flex-col gap-1">
        <Div className="flex min-w-0 flex-row flex-wrap items-center gap-2">
          {!repeatsPageTitle && (
            <H2 className="min-w-0 border-0 pb-0 text-2xl leading-tight font-semibold tracking-tight [overflow-wrap:anywhere] lg:text-3xl">
              {title}
            </H2>
          )}
          {badges}
        </Div>
        {subtitle && (
          <P className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
            {subtitle}
          </P>
        )}
      </Div>
      {smartButtons}
    </Div>
  );
}

export interface RecordSmartButton {
  id: string;
  label: string;
  value: number | string;
  icon?: ReactNode;
  onClick?: () => void;
}

/** Odoo smart buttons: related counts with a jump to the related view. */
export function RecordSmartButtons({
  locale,
  items,
}: {
  locale: CountryLanguage;
  items: readonly RecordSmartButton[];
}): JSX.Element | null {
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  if (!items.length) {
    return null;
  }
  return (
    <Div className="grid min-w-0 shrink-0 grid-cols-2 overflow-hidden rounded-sm border @lg/rf:grid-cols-4 @4xl/rf:flex @4xl/rf:flex-row">
      {items.map((item) => {
        const body = (
          <>
            {item.icon && (
              <Span className="shrink-0 text-muted-foreground [&_svg]:size-5">
                {item.icon}
              </Span>
            )}
            <Span className="flex min-w-0 flex-col items-start leading-tight">
              <Span className="text-sm font-semibold tabular-nums text-primary">
                {typeof item.value === "number"
                  ? number.format(item.value)
                  : item.value}
              </Span>
              <Span className="truncate text-xs text-muted-foreground">
                {item.label}
              </Span>
            </Span>
          </>
        );
        const className =
          "flex h-auto min-h-12 min-w-0 flex-row items-center justify-start gap-2 rounded-none border-e border-b px-3 py-1.5 text-start @4xl/rf:min-w-28 @4xl/rf:border-b-0 @4xl/rf:last:border-e-0";
        return item.onClick ? (
          <Button
            key={item.id}
            type="button"
            variant="ghost"
            size="unset"
            className={cn(className, "font-normal")}
            onClick={item.onClick}
          >
            {body}
          </Button>
        ) : (
          <Div key={item.id} className={className}>
            {body}
          </Div>
        );
      })}
    </Div>
  );
}

export interface RecordField {
  id: string;
  label: string;
  value: ReactNode;
}

/** A labeled field group: muted label column, value column. */
export function RecordFieldGroup({
  title,
  fields,
  empty = "-",
}: {
  title?: string;
  fields: readonly RecordField[];
  empty?: string;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-col gap-1">
      {title && (
        <P className="mb-1 border-b pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {title}
        </P>
      )}
      <Div className="grid min-w-0 grid-cols-[minmax(7rem,38%)_minmax(0,1fr)] gap-x-4">
        {fields.map((field) => (
          <Div key={field.id} className="contents">
            <Span className="min-w-0 py-1.5 text-sm font-medium wrap-anywhere hyphens-auto text-foreground/80">
              {field.label}
            </Span>
            <Div className="min-w-0 py-1.5 text-sm [overflow-wrap:anywhere]">
              {field.value === null ||
              field.value === undefined ||
              field.value === "" ? (
                <Span className="text-muted-foreground">{empty}</Span>
              ) : (
                field.value
              )}
            </Div>
          </Div>
        ))}
      </Div>
    </Div>
  );
}

/** Two field groups side by side, stacked on narrow sheets. */
export function RecordFieldGroups({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  return (
    <Div className="grid min-w-0 grid-cols-1 gap-x-10 gap-y-4 @3xl/rf:grid-cols-2">
      {children}
    </Div>
  );
}

export interface RecordNotebookPage {
  id: string;
  label: string;
  count?: number;
  content: ReactNode;
}

/** Odoo notebook: bordered tabs under the field groups. */
export function RecordNotebook({
  pages,
  value,
  onValueChange,
}: {
  pages: readonly RecordNotebookPage[];
  value?: string;
  onValueChange?: (value: string) => void;
}): JSX.Element | null {
  const [local, setLocal] = useState(pages[0]?.id ?? "");
  const active = value ?? local;
  if (!pages.length) {
    return null;
  }
  return (
    <Tabs
      value={pages.some((page) => page.id === active) ? active : pages[0]?.id}
      onValueChange={(next) => {
        setLocal(next);
        onValueChange?.(next);
      }}
    >
      <TabsList className="h-auto w-full justify-start gap-0 overflow-x-auto rounded-none border-0 border-b bg-transparent p-0">
        {pages.map((page) => (
          <TabsTrigger
            key={page.id}
            value={page.id}
            className="-mb-px h-auto min-h-10 gap-1.5 rounded-none rounded-t-sm border border-transparent px-4 py-2 text-sm font-normal text-muted-foreground shadow-none data-[state=active]:border-border data-[state=active]:border-t-2 data-[state=active]:border-t-primary data-[state=active]:border-b-card data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-none"
          >
            {page.label}
            {page.count !== undefined && page.count > 0 && (
              <Span className="rounded bg-muted px-1.5 text-xs tabular-nums text-muted-foreground">
                {page.count}
              </Span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
      {pages.map((page) => (
        <TabsContent key={page.id} value={page.id} className="mt-4 min-w-0">
          {page.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
