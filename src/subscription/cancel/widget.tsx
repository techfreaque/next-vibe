/**
 * Subscription Cancel Widget
 * Form to cancel an existing subscription with two-step destructive confirmation
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Alert, AlertDescription } from "next-vibe/ui/components/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "next-vibe/ui/components/alert-dialog";
import { Button } from "next-vibe/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import { Switch } from "next-vibe/ui/components/switch";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetIsSubmitting,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";
import { useId, useState } from "react";

import { scopedTranslation } from "../i18n";
import definition from "./definition";

/**
 * Props for custom widget
 */
interface CustomWidgetProps {
  field: (typeof definition.DELETE)["fields"];
}

function CancellationFeedbackFields({
  field: { children },
}: CustomWidgetProps): JSX.Element {
  return (
    <>
      <SelectFieldWidget
        fieldName="reason"
        field={{
          ...withValue(children.reason, undefined, null),
          theme: { descriptionStyle: "inline" },
        }}
      />
      <TextareaFieldWidget
        fieldName="comment"
        field={withValue(children.comment, undefined, null)}
      />
    </>
  );
}

function CancelRenewalForm(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.DELETE>();
  const submit = useWidgetOnSubmit();
  const submitting = useWidgetIsSubmitting();

  return (
    <Div className="flex flex-col gap-4">
      <FormAlertWidget field={{}} />
      <CancellationFeedbackFields field={definition.DELETE.fields} />
      <DialogFooter>
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            className="h-auto min-h-9 whitespace-normal"
            disabled={submitting}
          >
            {t("widget.renewal.keep")}
          </Button>
        </DialogClose>
        <Button
          type="button"
          variant="destructive"
          className="h-auto min-h-9 whitespace-normal"
          disabled={!submit || submitting}
          onClick={() => submit?.()}
        >
          {t("widget.renewal.turnOff")}
        </Button>
      </DialogFooter>
    </Div>
  );
}

/**
 * Small auto-renew switch for the plan card. Turning it off opens the
 * explanatory dialog; nothing changes until the buyer confirms there.
 */
export function SubscriptionAutoRenewSwitch({
  locale,
  user,
  logger,
  platform,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  platform: Platform;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [open, setOpen] = useState(false);
  const switchId = useId();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Div
        className="flex items-center gap-2"
        data-testid="subscription-auto-renew"
      >
        <Switch
          id={switchId}
          checked={!open}
          onCheckedChange={(checked) => {
            if (!checked) {
              setOpen(true);
            }
          }}
        />
        <Label
          htmlFor={switchId}
          className="cursor-pointer font-normal text-muted-foreground"
        >
          {t("widget.renewal.label")}
        </Label>
      </Div>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("widget.renewal.title")}</DialogTitle>
          <DialogDescription>
            {t("widget.renewal.description")}
          </DialogDescription>
        </DialogHeader>
        <EndpointsPage
          endpoint={definition}
          widget={<CancelRenewalForm />}
          locale={locale}
          user={user}
          logger={logger}
          platform={platform}
          endpointOptions={{
            delete: {
              autoPrefillData: { cancelAtPeriodEnd: true },
              mutationOptions: {
                onSuccess: async () => {
                  setOpen(false);
                  const { apiClient } =
                    await import("next-vibe/unified-ui/hooks/store");
                  const { default: subscriptionDefinition } =
                    await import("../definition");
                  await apiClient.refetchEndpoint(
                    subscriptionDefinition.GET,
                    logger,
                  );
                },
              },
            },
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

/**
 * Subscription Cancel Container Widget
 * Two-step destructive confirmation before canceling subscription
 */
export function SubscriptionCancelContainer({
  field,
}: CustomWidgetProps): JSX.Element {
  const t = useWidgetTranslation<typeof definition.DELETE>();
  const children = field.children;
  const value = useWidgetValue<typeof definition.DELETE>();
  const { pop, canGoBack } = useWidgetNavigation();
  const onSubmit = useWidgetOnSubmit();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleCancelClick = (): void => {
    setConfirmOpen(true);
  };

  const handleConfirm = (): void => {
    setConfirmOpen(false);
    onSubmit?.();
  };

  if (value?.success) {
    return (
      <Div className="flex flex-col gap-4 p-4 rounded-lg border bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800">
        <Div className="flex items-center gap-3">
          <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <Div className="flex flex-col gap-0.5">
            <Span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">
              {t("delete.success.title")}
            </Span>
            {value.message ? (
              <Span className="text-sm text-emerald-700 dark:text-emerald-300">
                {value.message}
              </Span>
            ) : null}
          </Div>
        </Div>
        {canGoBack && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              pop();
            }}
            className="self-start gap-1.5 -ml-1"
          >
            <ChevronLeft className="h-4 w-4" />
            {t("widget.back")}
          </Button>
        )}
      </Div>
    );
  }

  return (
    <Div className="flex flex-col gap-4 p-4">
      {canGoBack && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            pop();
          }}
          className="self-start gap-1.5 -ml-1"
        >
          <ChevronLeft className="h-4 w-4" />
          {t("widget.back")}
        </Button>
      )}

      {/* Warning Alert */}
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>{t("delete.warning")}</AlertDescription>
      </Alert>

      <FormAlertWidget field={{}} />

      {/* Form Fields */}
      <BooleanFieldWidget
        fieldName="cancelAtPeriodEnd"
        field={withValue(children.cancelAtPeriodEnd, undefined, null)}
      />
      <CancellationFeedbackFields field={field} />

      {/* Submit Button — opens confirmation dialog */}
      <Button
        type="button"
        variant="outline"
        onClick={handleCancelClick}
        className="w-full"
      >
        {t("delete.submit.label")}
      </Button>

      {/* Two-step confirmation dialog */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("widget.confirm.title")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("widget.confirm.description")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("widget.confirm.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t("widget.confirm.proceed")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Div>
  );
}
