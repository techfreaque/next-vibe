"use client";

import { Div } from "next-vibe/ui/components/div";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import type { JSX, ReactNode } from "react";

import { cn } from "../../../_shared/cn";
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
  description,
  backButton,
  primaryAction,
  secondaryActions,
  alert,
  result,
  width = "form",
  className,
  children,
}: {
  title: string;
  description?: string;
  backButton?: ReactNode;
  primaryAction?: ReactNode;
  /** Outline/ghost actions shown left of the primary action. */
  secondaryActions?: ReactNode;
  alert?: ReactNode;
  /** Shown under the footer after a successful submit. */
  result?: ReactNode;
  /** `form` keeps inputs at a readable width; `wide` uses the page width. */
  width?: "form" | "wide";
  className?: string;
  children: ReactNode;
}): JSX.Element {
  const inTools = useActionPage();
  const fields = (
    <CompactFieldHelpContext.Provider value="informative">
      {children}
    </CompactFieldHelpContext.Provider>
  );
  const footer = (primaryAction || secondaryActions) && (
    <Div
      className={cn(
        "flex flex-col gap-2 @md:flex-row @md:flex-wrap @md:items-center [&>*]:w-full @md:[&>*]:w-auto [&_button]:min-h-11 @md:[&_button]:min-h-0",
        inTools ? "border-t bg-muted/15 px-4 py-3 @xl:px-5" : "@md:justify-end",
      )}
    >
      {inTools ? primaryAction : secondaryActions}
      {inTools ? secondaryActions : primaryAction}
    </Div>
  );
  return (
    <WidgetShell
      layout="page"
      className={cn(width === "form" && "mx-auto max-w-3xl", className)}
    >
      <WidgetHeader
        size="page"
        title={title}
        subtitle={description}
        backButton={backButton}
        border={!inTools}
        className={cn(
          inTools &&
            "[&_h1]:[overflow-wrap:anywhere] [&_h1]:text-[1.65rem] @xl:[&_h1]:text-[1.875rem]",
        )}
      />
      {alert ?? <FormAlertWidget field={{}} />}
      {inTools ? (
        <Div
          data-action-surface
          className="flex min-w-0 flex-col rounded-xl border bg-card"
        >
          <Div className="flex min-w-0 flex-col gap-4 p-4 @xl:p-5">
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
      {result}
    </WidgetShell>
  );
}

export function AdminFormSection({
  title,
  columns = 1,
  children,
}: {
  title: string;
  columns?: 1 | 2;
  children: ReactNode;
}): JSX.Element {
  const inTools = useActionPage();
  return (
    <SectionGroup
      title={title}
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
