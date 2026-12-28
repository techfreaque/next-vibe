"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "next-vibe/ui/components/alert-dialog";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type definition from "./definition";

type Endpoint = typeof definition.POST;

export function AdminRemoveNewsletterWidget({
  field,
}: {
  field: Endpoint["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<Endpoint>();
  const form = useWidgetForm<Endpoint>();
  const result = useWidgetValue<Endpoint>();
  const response = useWidgetResponse();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const submitting = useWidgetIsSubmitting() === true;
  const { submitAndWait, onSubmit } = useWidgetContext();
  const email = form.watch("email")?.trim();
  const subscriptionId = form.watch("subscriptionId");
  const checkedEmail = result?.subscriptionEmail;
  const checked =
    !!checkedEmail && (email ? email === checkedEmail : !!subscriptionId);
  const showResult =
    result && response?.success !== false && (!interactive || checked);

  const run = async (dryRun: boolean): Promise<void> => {
    form.setValue("dryRun", dryRun, { shouldDirty: true });
    if (!submitAndWait) {
      onSubmit?.();
      return;
    }
    try {
      await submitAndWait();
    } finally {
      form.setValue("dryRun", true, { shouldDirty: true });
    }
  };

  return (
    <WidgetShell layout="page" className="gap-4">
      {!responseOnly && (
        <WidgetHeader
          size="page"
          title={t("title")}
          subtitle={t("description")}
        />
      )}
      <FormAlertWidget field={{}} />
      {interactive && (
        <Div className="flex flex-col gap-3">
          <TextFieldWidget
            fieldName="email"
            field={{ ...field.children.email, disabled: submitting }}
            autoCapitalize="none"
            spellCheck={false}
          />
          <Button
            type="button"
            className="self-start"
            disabled={submitting}
            onClick={() => void run(true)}
          >
            {submitting ? t("widget.checking") : t("widget.check")}
          </Button>
        </Div>
      )}

      {showResult && !submitting && (
        <Div aria-live="polite">
          <ResultBanner
            variant={result.removed ? "success" : "info"}
            title={t(
              result.removed
                ? "removed"
                : result.preview && result.wouldRemove
                  ? "widget.eligible"
                  : result.wouldRemove
                    ? "widget.verifyAgain"
                    : "widget.alreadyRemoved",
            )}
            message={checkedEmail}
          >
            {interactive &&
              checkedEmail &&
              result.preview &&
              result.wouldRemove && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button type="button" variant="destructive">
                      {t("widget.confirm")}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>{t("title")}</AlertDialogTitle>
                      <AlertDialogDescription>
                        {t("widget.confirmAddress", { email: checkedEmail })}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>
                        {t("widget.cancel")}
                      </AlertDialogCancel>
                      <AlertDialogAction onClick={() => void run(false)}>
                        {t("widget.confirm")}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
          </ResultBanner>
        </Div>
      )}
    </WidgetShell>
  );
}
