"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Label } from "next-vibe/ui/components/label";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX, ReactNode } from "react";

/**
 * The form page of every vendor mail sender write: back, title, fields, the server
 * error and submit; after success a confirmation.
 */
export function VendorMailBindingFormPage({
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
  /** What happens when the user confirms, shown above the fields. */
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

/** Two-column field grid on wide screens, one column on narrow ones. */
export function VendorMailBindingFields({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  return (
    <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-2">
      {children}
    </Div>
  );
}

/**
 * What the record page knows when it opens the add or edit form: the accounts
 * of the vendor's company a sender may book to. Forms opened elsewhere (a
 * link, the AI) find it empty and fall back to the account picker.
 */
export const bindingFormContext: {
  accounts: readonly BindingAccountOption[];
} = { accounts: [] };

export interface BindingAccountOption {
  id: string;
  label: string;
  prepaid: boolean;
}

/** The account choice as a plain dropdown of the company's usable accounts. */
export function BindingAccountSelect({
  value,
  onChange,
  accounts,
  label,
  description,
  placeholder,
}: {
  value: string | undefined;
  onChange: (id: string) => void;
  accounts: readonly BindingAccountOption[];
  label: string;
  description: string;
  placeholder: string;
}): JSX.Element {
  const selected = accounts.find((account) => account.id === value);
  return (
    <Div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor="vendor-mail-binding-account">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id="vendor-mail-binding-account" className="min-h-10">
          <SelectValue placeholder={placeholder}>{selected?.label}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {accounts.map((account) => (
            <SelectItem key={account.id} value={account.id}>
              {account.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Span className="text-xs text-muted-foreground">{description}</Span>
    </Div>
  );
}
