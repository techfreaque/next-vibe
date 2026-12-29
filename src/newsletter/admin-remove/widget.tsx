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
import { Button, buttonVariants } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useState } from "react";

import type definition from "./definition";
import type { AdminRemoveOutput } from "./definition";

type Endpoint = typeof definition.POST;

function matchesSubscription(
  email: string | undefined,
  subscriptionId: string | undefined,
  record: AdminRemoveOutput,
): boolean {
  const address = email?.trim();
  return (
    Boolean(address || subscriptionId) &&
    (!address || address === record.subscriptionEmail) &&
    (!subscriptionId ||
      subscriptionId.toLowerCase() === record.matchedSubscriptionId)
  );
}

export function AdminRemoveNewsletterWidget({
  field,
}: {
  field: Endpoint["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<Endpoint>();
  const form = useWidgetForm<Endpoint>();
  const result = useWidgetValue<Endpoint>();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const submitting = useWidgetIsSubmitting() === true;
  const { submitAndWait, onSubmit } = useWidgetContext();
  const [confirming, setConfirming] = useState(false);
  const email = form?.watch("email");
  const subscriptionId = form?.watch("subscriptionId");
  const currentResult =
    result &&
    (!interactive || matchesSubscription(email, subscriptionId, result))
      ? result
      : undefined;

  const confirm = async (record: AdminRemoveOutput): Promise<void> => {
    const currentEmail = form.getValues("email");
    const currentId = form.getValues("subscriptionId");
    if (
      !submitAndWait ||
      confirming ||
      !matchesSubscription(currentEmail, currentId, record)
    ) {
      return;
    }

    setConfirming(true);
    // Match both identifiers so a changed record requires a new lookup.
    form.setValue("subscriptionId", record.matchedSubscriptionId, {
      shouldDirty: true,
    });
    form.setValue("email", record.subscriptionEmail, { shouldDirty: true });
    form.setValue("dryRun", false, { shouldDirty: true });
    try {
      await submitAndWait();
    } finally {
      form.setValue("dryRun", true, { shouldDirty: true });
      form.setValue("subscriptionId", currentId, { shouldDirty: true });
      form.setValue("email", currentEmail, { shouldDirty: true });
      setConfirming(false);
    }
  };

  const preview = currentResult?.preview && currentResult.wouldRemove;
  const resultTitle = currentResult?.removed
    ? t("removed")
    : currentResult?.wouldRemove
      ? t(preview ? "widget.eligible" : "widget.verifyAgain")
      : t("widget.alreadyRemoved");

  if (!interactive) {
    return currentResult ? (
      <ResultBanner
        variant={currentResult.removed ? "success" : "info"}
        title={resultTitle}
        message={currentResult.subscriptionEmail}
        className="[overflow-wrap:anywhere]"
      />
    ) : (
      <FormAlertWidget field={{}} />
    );
  }

  return (
    <AdminForm
      title={t("title")}
      description={t("description")}
      primaryAction={
        <Button
          type="submit"
          disabled={submitting || confirming}
          onClick={() => {
            if (confirming) {
              return;
            }
            form.setValue("dryRun", true, { shouldDirty: true });
            if (!submitAndWait) {
              onSubmit?.();
            }
          }}
        >
          {t("widget.check")}
        </Button>
      }
      result={
        <Div aria-live="polite">
          {submitting || confirming ? (
            <LoadingBlock
              announce
              size="sm"
              message={t(confirming ? "widget.removing" : "widget.checking")}
            />
          ) : currentResult && preview ? (
            <SectionGroup title={t("widget.match")}>
              <Div className="flex flex-col gap-4">
                <DetailGrid>
                  <DetailField
                    label={t("email")}
                    value={currentResult.subscriptionEmail}
                  />
                  {currentResult.subscriberName && (
                    <DetailField
                      label={t("widget.name")}
                      value={currentResult.subscriberName}
                    />
                  )}
                </DetailGrid>
                <Span className="text-sm text-muted-foreground">
                  {t("widget.eligible")}
                </Span>
                {submitAndWait && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        type="button"
                        variant="destructive"
                        className="min-h-11 self-stretch @md:min-h-0 @md:self-start"
                      >
                        {t("widget.confirm")}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="w-[calc(100%-2rem)] rounded-lg [overflow-wrap:anywhere]">
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t("title")}</AlertDialogTitle>
                        <AlertDialogDescription>
                          {t("widget.confirmAddress", {
                            email: currentResult.subscriptionEmail,
                          })}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>
                          {t("widget.cancel")}
                        </AlertDialogCancel>
                        <AlertDialogAction
                          className={buttonVariants({
                            variant: "destructive",
                            className: "min-h-11 sm:min-h-0",
                          })}
                          onClick={() => void confirm(currentResult)}
                        >
                          {t("widget.confirm")}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </Div>
            </SectionGroup>
          ) : currentResult ? (
            <ResultBanner
              variant={currentResult.removed ? "success" : "info"}
              title={resultTitle}
              message={currentResult.subscriptionEmail}
              className="[overflow-wrap:anywhere]"
            />
          ) : null}
        </Div>
      }
    >
      <TextFieldWidget
        fieldName="email"
        field={{ ...field.children.email, disabled: submitting || confirming }}
        autoCapitalize="none"
        spellCheck={false}
      />
    </AdminForm>
  );
}
