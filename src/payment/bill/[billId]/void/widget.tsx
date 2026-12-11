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
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function BillVoidWidget({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const disabled = useWidgetDisabled();
  const submitting = useWidgetIsSubmitting();
  const onSubmit = useWidgetOnSubmit();
  const showActions = interactive && !responseOnly;
  const reason = form.watch("reason")?.trim();
  const canConfirm =
    onSubmit &&
    !!reason &&
    reason.length <= 500 &&
    !submitting &&
    !disabled;

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={t("description")}
      />
      <FormAlertWidget field={{}} />
      {data?.voidedAt ? (
        <ResultBanner
          variant="success"
          title={t("success.title")}
          message={t("success.description")}
        >
          <DetailGrid>
            <DetailField
              label={t("voidedAt")}
              value={formatDocDate(data.voidedAt, locale)}
            />
          </DetailGrid>
          {showActions && navigation.canGoBack && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => navigation.pop()}
            >
              {t("viewBill")}
            </Button>
          )}
        </ResultBanner>
      ) : (
        showActions && (
          <Div className="flex flex-col gap-4">
            <TextareaFieldWidget fieldName="reason" field={children.reason} />
            <Div className="flex flex-wrap items-center justify-end gap-2">
              {navigation.canGoBack && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => navigation.pop()}
                >
                  {t("cancel")}
                </Button>
              )}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={!canConfirm}
                  >
                    {t("confirm")}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>{t("confirmTitle")}</AlertDialogTitle>
                    <AlertDialogDescription>
                      {t("description")}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <DetailGrid>
                    <DetailField label={t("reason")} value={reason} />
                  </DetailGrid>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      onClick={() => onSubmit?.()}
                    >
                      {t("confirm")}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </Div>
          </Div>
        )
      )}
    </WidgetShell>
  );
}
