"use client";

import { Button } from "next-vibe/ui/components/button";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX, ReactNode } from "react";

/**
 * The form page every pricelist create, edit, archive and rule widget uses:
 * back, title, fields, the server error, submit; after success a short
 * confirmation.
 */
export function PricelistFormPage({
  title,
  description,
  consequence,
  submit,
  done,
  doneTitle,
  doneMessage,
  labels,
  children,
}: {
  title: string;
  description?: string;
  consequence?: string;
  submit: ReactNode;
  done: boolean;
  doneTitle: string;
  doneMessage: string;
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
      <AdminForm title={title} backButton={backButton}>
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
