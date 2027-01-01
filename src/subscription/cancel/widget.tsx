/**
 * Subscription Cancel Widget
 * One tap ends the renewal; the tool form can also end a plan at once, which
 * asks first
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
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
import { Div } from "next-vibe/ui/components/div";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import { Switch } from "next-vibe/ui/components/switch";
import { useRouter } from "next-vibe/ui/hooks/use-navigation";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";
import { useId, useState } from "react";

import { PAGE_DIALOG } from "@/payment/checkout/dialog-class";

import { PageError } from "../create/plans-page/page-error";
import { scopedTranslation } from "../i18n";
import { CANCELED_PAGE } from "./answer/constants";
import answerDefinitions from "./answer/definition";
import definition from "./definition";

/**
 * Props for custom widget
 */
interface CustomWidgetProps {
  field: (typeof definition.DELETE)["fields"];
}

/**
 * Cancels the renewal with one tap and opens the page that says so and asks
 * why. Nothing stands before the cancellation; a tap by mistake is taken back
 * on that page.
 */
export function CancelPlanControl({
  locale,
  user,
  logger,
  label,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  /** Text of the plain link. Without it the control is a switch. */
  label?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const router = useRouter();
  const cancel = useApiMutation(definition.DELETE, logger, user);
  const [leaving, setLeaving] = useState(false);
  const [failed, setFailed] = useState<string>();
  const switchId = useId();
  const busy = cancel.isPending || leaving;

  const turnOff = async (): Promise<void> => {
    setFailed(undefined);
    const response = await cancel.mutateAsync({
      requestData: { cancelAtPeriodEnd: true },
    });
    if (!response.success) {
      setFailed(response.message);
      return;
    }
    setLeaving(true);
    const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
    const { default: subscriptionDefinition } = await import("../definition");
    await apiClient.refetchEndpoint(subscriptionDefinition.GET, logger);
    router.push(`/${locale}${CANCELED_PAGE}`);
  };

  return (
    <Div className="flex flex-col items-start gap-2">
      {failed && <PageError message={failed} />}
      {label ? (
        <Button
          type="button"
          className="h-auto min-h-11 whitespace-normal px-0 text-base text-muted-foreground underline"
          variant="link"
          data-testid="subscription-auto-renew"
          disabled={busy}
          onClick={() => void turnOff()}
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {label}
        </Button>
      ) : (
        <Div
          className="flex items-center gap-2"
          data-testid="subscription-auto-renew"
        >
          <Switch
            id={switchId}
            checked={!busy}
            disabled={busy}
            onCheckedChange={(checked) => {
              if (!checked) {
                void turnOff();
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
      )}
    </Div>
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
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();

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
        <EndpointsPage
          endpoint={answerDefinitions}
          forceMethod="GET"
          locale={locale}
          user={user}
          logger={logger}
          platform={platform}
        />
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
        <AlertDialogContent className={PAGE_DIALOG}>
          <AlertDialogHeader className="text-left">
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
