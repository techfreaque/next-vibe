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
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatPercent } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import type { JSX } from "react";
import { z } from "zod";

import listDefinition from "../../list/definition";
import type definition from "./definition";

export function TaxRateDeleteWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const submitting = useWidgetIsSubmitting();
  const onSubmit = useWidgetOnSubmit();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const rateId = form.watch("rateId");
  const selected = z.uuid().safeParse(rateId).success;
  const lookup = useApiQuery({
    endpoint: listDefinition.GET,
    requestData: { rateId, page: 1, pageSize: 1 },
    options: {
      enabled: interactive && selected && !data?.deleted,
      queryKey: `tax-rate-deactivate:${rateId}`,
      staleTime: 0,
    },
    logger,
    user,
  });
  const rate =
    !lookup.isLoadingFresh &&
    lookup.data?.rates?.find((row) => row.id === rateId);
  const back = (): void => {
    if (navigation.canGoBack) {
      navigation.pop();
    } else {
      navigation.push(listDefinition.GET, {});
    }
  };

  return (
    <AdminForm
      title={t("rate.delete.title")}
      about={rate ? rate.name : undefined}
      backButton={
        interactive && (
          <Button type="button" variant="ghost" onClick={back}>
            {t("rate.delete.widget.backToList")}
          </Button>
        )
      }
      primaryAction={
        interactive &&
        rate &&
        !data?.deleted && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                type="button"
                variant="destructive"
                disabled={submitting || !onSubmit}
              >
                {t("rate.delete.titleShort")}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {t("rate.delete.widget.confirmTitle")}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {t("rate.delete.widget.confirmDescription")}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <DetailGrid columns={2}>
                <DetailField
                  label={t("rate.list.response.rate.name")}
                  value={rate.name}
                />
                <DetailField
                  label={t("rate.list.response.rate.rate")}
                  value={formatPercent(rate.rate, locale)}
                />
              </DetailGrid>
              <AlertDialogFooter>
                <AlertDialogCancel>
                  {t("rate.delete.widget.cancelButton")}
                </AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={() => onSubmit?.()}
                >
                  {t("rate.delete.widget.confirmButton")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )
      }
    >
      {data?.deleted ? (
        <ResultBanner
          variant="success"
          title={t("rate.delete.success.title")}
          message={t("rate.delete.success.description")}
        >
          <Button type="button" variant="outline" onClick={back}>
            {t("rate.delete.widget.backToList")}
          </Button>
        </ResultBanner>
      ) : (
        interactive && (
          <>
            {!selected && (
              <EntityPickerFieldWidget
                fieldName="rateId"
                field={field.children.rateId}
              />
            )}
            {selected &&
              (lookup.isLoadingFresh ? (
                <LoadingBlock />
              ) : rate ? (
                <DetailGrid columns={3}>
                  <DetailField
                    label={t("rate.list.response.rate.company")}
                    value={rate.companyName}
                  />
                  <DetailField
                    label={t("rate.list.response.rate.code")}
                    value={rate.code}
                  />
                  <DetailField
                    label={t("rate.list.response.rate.rate")}
                    value={formatPercent(rate.rate, locale)}
                  />
                </DetailGrid>
              ) : (
                <EmptyBlock
                  title={
                    lookup.error?.message ??
                    t("rate.update.widget.notFoundTitle")
                  }
                  action={
                    lookup.isError
                      ? {
                          label: t("rate.list.widget.retry"),
                          onClick: () => void lookup.refetch(),
                        }
                      : undefined
                  }
                />
              ))}
          </>
        )
      )}
    </AdminForm>
  );
}
