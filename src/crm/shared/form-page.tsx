"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX, ReactNode } from "react";

/**
 * The one form page every CRM create, edit and action widget uses: back,
 * title, the fields, the server error, submit; after success a confirmation
 * with a way back to the record.
 */
export function CrmFormPage({
  title,
  description,
  consequence,
  submit,
  done,
  doneTitle,
  doneMessage,
  doneAction,
  labels,
  children,
}: {
  title: string;
  description?: string;
  /** What happens when the user confirms, shown above the fields. */
  consequence?: string;
  submit: ReactNode;
  done: boolean;
  doneTitle: string;
  doneMessage: string;
  /** Primary button after success, e.g. open the opportunity. */
  doneAction?: { label: string; onClick: () => void };
  labels: { back: string; cancel: string };
  children?: ReactNode;
}): JSX.Element {
  const navigation = useWidgetNavigation();
  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
      className="-ml-1 gap-1.5 self-start"
    >
      <ChevronLeft className="h-4 w-4" />
      {labels.back}
    </Button>
  ) : undefined;

  if (done) {
    return (
      <AdminForm
        title={title}
        backButton={backButton}
        primaryAction={
          doneAction ? (
            <Button type="button" onClick={doneAction.onClick}>
              {doneAction.label}
            </Button>
          ) : undefined
        }
      >
        <ResultBanner
          variant="success"
          title={doneTitle}
          message={doneMessage}
        />
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={title}
      description={description}
      backButton={backButton}
      secondaryActions={
        navigation.canGoBack ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => navigation.pop()}
          >
            {labels.cancel}
          </Button>
        ) : undefined
      }
      primaryAction={submit}
    >
      <FormAlertWidget field={{}} />
      {consequence && (
        <Span className="text-sm text-muted-foreground">{consequence}</Span>
      )}
      {children}
    </AdminForm>
  );
}

/** Two-column field grid on wide screens, one column on narrow ones. */
export function CrmFields({ children }: { children: ReactNode }): JSX.Element {
  return (
    <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-2">
      {children}
    </Div>
  );
}
