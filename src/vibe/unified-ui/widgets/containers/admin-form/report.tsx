"use client";

import { Div } from "next-vibe/ui/components/div";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, type ReactNode, useEffect, useRef } from "react";

import { CompactFieldHelpContext } from "../../form-fields/_shared/description-style";
import { FormAlertWidget } from "../../interactive/form-alert/widget";
import { AdminFormMore } from "./more";

/**
 * A report that only reads: it calculates as soon as it opens and again when
 * `runFor` (the company) changes. The filters stay in one compact row above.
 */
export function AdminReport({
  title,
  description,
  runFor,
  filters,
  more,
  submit,
  actions,
  notice,
  children,
}: {
  title: string;
  description?: string;
  /** What the report is about. Nothing runs while it is empty. */
  runFor: string | undefined;
  /** Left out when there is nothing to choose: the report then runs by itself. */
  filters?: ReactNode;
  /** Filters most people never touch, folded away. */
  more?: { title: string; expanded?: boolean; content: ReactNode };
  submit: ReactNode;
  /** Buttons next to the title, such as adding a record to the report. */
  actions?: ReactNode;
  notice?: ReactNode;
  /** The calculated report. */
  children?: ReactNode;
}): JSX.Element {
  useReportOnOpen(runFor);
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={title}
        subtitle={description}
        actions={actions}
      />
      <FormAlertWidget field={{}} />
      {notice}
      {filters ? (
        <CompactFieldHelpContext.Provider value="informative">
          <Div className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4">
            <Div className="flex min-w-0 flex-col gap-3 @lg:flex-row @lg:items-start">
              <Div className="grid min-w-0 flex-1 gap-3 @lg:grid-cols-2 @3xl:grid-cols-3">
                {filters}
              </Div>
              <Div className="shrink-0 @lg:pt-6 [&_button]:w-full @lg:[&_button]:w-auto">
                {submit}
              </Div>
            </Div>
            {more ? (
              <AdminFormMore title={more.title} expanded={more.expanded}>
                {more.content}
              </AdminFormMore>
            ) : null}
          </Div>
        </CompactFieldHelpContext.Provider>
      ) : null}
      {children}
    </WidgetShell>
  );
}

function useReportOnOpen(runFor: string | undefined): void {
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const onSubmit = useWidgetOnSubmit();
  const hasResult = useWidgetValue() !== undefined;
  const ranFor = useRef<string | undefined>(undefined);
  // A page that answers before the choice (the list of cars to pick from)
  // holds no result for the choice yet.
  const answeredBefore = useRef(false);
  useEffect(() => {
    if (!runFor) {
      answeredBefore.current ||= hasResult;
      return;
    }
    if (!interactive || responseOnly || !onSubmit) {
      return;
    }
    if (ranFor.current === runFor) {
      return;
    }
    const opened = ranFor.current === undefined;
    ranFor.current = runFor;
    // Opened with a result already there (a saved tool call): keep it.
    if (opened && hasResult && !answeredBefore.current) {
      return;
    }
    onSubmit();
  }, [runFor, interactive, responseOnly, onSubmit, hasResult]);
}
