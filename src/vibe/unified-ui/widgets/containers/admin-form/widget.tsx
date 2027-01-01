"use client";

import { Div } from "next-vibe/ui/components/div";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { Children, type JSX, type ReactNode } from "react";

import { cn } from "../../../_shared/cn";
import {
  useWidgetIsInteractive,
  useWidgetNavigation,
} from "../../../_shared/use-widget-context";
import { useActionPage } from "../../../templates/action/preview-context";
import { CompactFieldHelpContext } from "../../form-fields/_shared/description-style";
import { FormAlertWidget } from "../../interactive/form-alert/widget";

/**
 * The one admin form template: page header (title, subtitle, Cancel/back),
 * form alert, section cards, and a footer whose primary action sits on the
 * right at its natural width (full width on a phone).
 */
export function AdminForm({
  title,
  overrideTitle,
  about,
  description,
  backButton,
  primaryAction,
  stickyPrimaryAction = false,
  secondaryActions,
  selection,
  status,
  alert,
  notice,
  result,
  saved = false,
  width = "form",
  className,
  children,
}: {
  title: string;
  /** The form's action name changes with its request. */
  overrideTitle?: boolean;
  /** The record the form acts on, by name. */
  about?: string;
  description?: string;
  backButton?: ReactNode;
  primaryAction?: ReactNode;
  /** Keep the action in view on a narrow screen. */
  stickyPrimaryAction?: boolean;
  /** Outline/ghost actions shown left of the primary action. */
  secondaryActions?: ReactNode;
  /** What the ticked rows add up to: it stays in view with the actions. */
  selection?: ReactNode;
  /**
   * What the last press found, right above the buttons. Given (also as null),
   * refusals show there too: a long form keeps its answer where people look.
   */
  status?: ReactNode;
  /** Replaces the message a refused submit shows. */
  alert?: ReactNode;
  /** Something to know before filling in the form; refusals still show. */
  notice?: ReactNode;
  /** Shown under the footer after a successful submit. */
  result?: ReactNode;
  /**
   * The record exists now: only the result stays, so a second press on the
   * button cannot save the same thing twice.
   */
  saved?: boolean;
  /** Compact forms keep short inputs together on the tools page. */
  width?: "form" | "compact" | "wide";
  className?: string;
  children: ReactNode;
}): JSX.Element {
  const inTools = useActionPage();
  const inDialog = useWidgetNavigation().current?.renderInModal === true;
  const compactWidth = width === "compact" && "mx-auto w-full max-w-2xl";
  const fields = (
    <CompactFieldHelpContext.Provider value="informative">
      {children}
    </CompactFieldHelpContext.Provider>
  );
  const keepInView = stickyPrimaryAction || Boolean(selection);
  // On a phone they share a row, so the footer leaves room for the form.
  const besides = secondaryActions && (
    <Div className="contents [&>*]:flex-auto @md:[&>*]:flex-none">
      {secondaryActions}
    </Div>
  );
  const footer = (primaryAction || secondaryActions || selection) && (
    <Div
      data-form-footer={keepInView ? "" : undefined}
      data-form-actions=""
      className={cn(
        "flex flex-wrap items-center gap-2 [&>*]:flex-auto @md:[&>*]:flex-none [&_button]:min-h-11 @md:[&_button]:min-h-0",
        inTools
          ? "rounded-b-xl border-t bg-card px-4 py-3 @3xl/page:bg-muted/15 @3xl/page:px-6"
          : "@md:justify-end",
        inTools &&
          keepInView &&
          (selection
            ? "sticky bottom-0 z-10 @3xl/page:bg-card"
            : "sticky bottom-0 z-10 @3xl/page:static"),
      )}
    >
      {status === undefined ? null : (
        <Div
          className={cn(
            "flex w-full flex-col gap-2 empty:hidden",
            // A long answer scrolls: the form above stays in reach.
            keepInView && "max-h-[40dvh] overflow-y-auto",
          )}
        >
          <FormAlertWidget field={{}} />
          {status}
        </Div>
      )}
      {selection ? (
        <Div
          className={cn(
            "basis-full text-sm font-medium tabular-nums @md:basis-auto",
            inTools ? "@md:order-last @md:ml-auto" : "@md:mr-auto",
          )}
        >
          {selection}
        </Div>
      ) : null}
      {inTools ? primaryAction : besides}
      {inTools ? besides : primaryAction}
    </Div>
  );
  // A form that hides its fields after saving leaves no empty card behind.
  const empty = !footer && Children.toArray(children).length === 0;
  const done = (useWidgetIsInteractive() && saved) || empty;
  return (
    <WidgetShell
      layout="page"
      // Tools and dialogs already provide their own scroll container.
      scroll={!inDialog && !inTools}
      className={cn(
        // In /tools the page frame sets the one sheet width for every form.
        !inTools && width === "form" && "mx-auto max-w-3xl",
        !inTools && compactWidth,
        className,
      )}
    >
      <WidgetHeader
        size="page"
        title={title}
        overrideTitle={inDialog || overrideTitle}
        about={about}
        subtitle={description}
        backButton={backButton}
        border={!inTools}
      />
      {alert ?? (status === undefined ? <FormAlertWidget field={{}} /> : null)}
      {done ? null : notice}
      {done ? null : inTools ? (
        <Div
          data-action-surface
          className={cn(
            "flex min-w-0 flex-col rounded-xl border bg-card",
            compactWidth,
          )}
        >
          <Div className="flex min-w-0 flex-col gap-4 p-4 @3xl/page:p-6">
            {fields}
          </Div>
          {footer}
        </Div>
      ) : (
        <>
          {fields}
          {footer}
        </>
      )}
      {result && inTools && compactWidth ? (
        <Div className={compactWidth}>{result}</Div>
      ) : (
        result
      )}
    </WidgetShell>
  );
}

export function AdminFormSection({
  title,
  columns = 1,
  collapsible,
  defaultOpen,
  children,
}: {
  title: string;
  columns?: 1 | 2;
  collapsible?: boolean;
  defaultOpen?: boolean;
  children: ReactNode;
}): JSX.Element {
  const inTools = useActionPage();
  return (
    <SectionGroup
      title={title}
      collapsible={collapsible}
      defaultOpen={defaultOpen}
      className={cn(
        inTools &&
          "rounded-none border-0 bg-transparent [&>div]:px-0 [&>div:first-child]:pt-0 [&>div:last-child]:pb-0",
      )}
    >
      <Div
        className={cn(
          "grid min-w-0 grid-cols-1 gap-4",
          columns === 2 && "@lg:grid-cols-2",
        )}
      >
        {children}
      </Div>
    </SectionGroup>
  );
}
