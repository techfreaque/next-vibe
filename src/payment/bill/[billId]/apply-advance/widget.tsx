"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";
import { z } from "zod";

import { BillStatus } from "@/payment/enum";
import { AdvanceFigures } from "@/payment/utils/advance-figures";

import { BillRuns } from "../../payment-batch/bill-runs";
import billDefinition from "../get/definition";
import definitions from "./definition";

/** Read view: what is open and how much advance the supplier still holds. */
export function BillAdvanceGetWidget({
  field,
}: {
  field: (typeof definitions.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definitions.GET>();
  const billId = form.watch("billId");

  const valid = z.uuid().safeParse(billId).success;
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;

  if (!valid) {
    return (
      <AdminForm title={t("get.title")} primaryAction={null}>
        <EntityPickerFieldWidget
          fieldName="billId"
          field={field.children.billId}
          onValueChange={() => {
            const selected = z.uuid().safeParse(form.getValues("billId"));
            if (selected.success) {
              navigation.replace(definitions.GET, {
                urlPathParams: { billId: selected.data },
              });
            }
          }}
        />
      </AdminForm>
    );
  }
  if (response?.success === false) {
    return (
      <AdminForm title={t("get.title")} primaryAction={null}>
        <ResultBanner variant="danger" title={response.message}>
          <Button
            type="button"
            variant="outline"
            onClick={() => void read?.refetch()}
          >
            {t("widget.retry")}
          </Button>
        </ResultBanner>
      </AdminForm>
    );
  }
  if (!data || read?.isLoadingFresh) {
    return <LoadingBlock message={t("widget.loading")} />;
  }
  const canApply =
    data.status === BillStatus.APPROVED &&
    data.openAmount > 0 &&
    data.availableAdvance > 0;
  return (
    <AdminForm title={t("get.title")} primaryAction={null}>
      <AdminFormSection title={t("get.description")}>
        <AdvanceFigures
          currency={data.currency}
          openAmount={data.openAmount}
          availableAdvance={data.availableAdvance}
          openLabel={(amount) => t("widget.open", { amount })}
          availableLabel={(amount) => t("widget.available", { amount })}
        />
        {canApply ? (
          <Div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() =>
                navigation.push(definitions.POST, {
                  urlPathParams: { billId },
                })
              }
            >
              {t("widget.apply")}
            </Button>
          </Div>
        ) : (
          <ResultBanner
            variant="info"
            title={
              data.hasSupplier
                ? t("widget.noAdvanceTitle")
                : t("errors.noSupplier")
            }
            message={
              data.hasSupplier ? t("widget.noAdvanceMessage") : undefined
            }
          />
        )}
      </AdminFormSection>
    </AdminForm>
  );
}

/** Apply form: settle the bill from the supplier's advance. */
export function BillApplyAdvanceWidget({
  field,
}: {
  field: (typeof definitions.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.POST>();
  const t = useWidgetTranslation<typeof definitions.POST>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definitions.POST>();
  const interactive = useWidgetIsInteractive();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const billId = form.watch("billId");
  const done = data !== undefined && data !== null;
  const validBillId = z.uuid().safeParse(billId).success;
  const readOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { billId },
        queryOptions: { enabled: interactive && validBillId && !done },
      },
    }),
    [interactive, validBillId, billId, done],
  );
  const read = useEndpoint(definitions, readOptions, logger, user).read;
  const summary =
    !read?.isLoadingFresh && read?.response?.success
      ? read.response.data
      : undefined;
  const readError =
    !read?.isLoadingFresh && read?.response?.success === false
      ? read.response
      : undefined;
  const currency = summary?.currency;

  const viewBill = (): void => {
    navigation.push(billDefinition.GET, { urlPathParams: { billId } });
  };
  const backButton = navigation.canGoBack && (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
    >
      <ChevronLeft className="h-4 w-4" />
      {t("widget.back")}
    </Button>
  );

  if (done) {
    const money = (amount: number): string =>
      currency ? formatMoney(amount, currency, locale) : String(amount);
    return (
      <ResultBanner
        variant="success"
        title={t("post.success.title")}
        message={
          data.status === BillStatus.PAID
            ? t("widget.settled")
            : t("widget.applied", {
                amount: money(data.appliedAmount),
                open: money(data.openAmount),
              })
        }
      >
        <Div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" onClick={viewBill}>
            {t("widget.viewBill")}
          </Button>
        </Div>
      </ResultBanner>
    );
  }

  const canApply =
    summary !== undefined &&
    summary.status === BillStatus.APPROVED &&
    summary.openAmount > 0 &&
    summary.availableAdvance > 0;

  return (
    <AdminForm
      title={t("post.title")}
      description={t("post.description")}
      backButton={backButton}
      primaryAction={
        canApply ? (
          <SubmitButtonWidget<typeof definitions.POST>
            field={{ text: "widget.submit" }}
          />
        ) : null
      }
    >
      <EntityPickerFieldWidget
        fieldName="billId"
        field={field.children.billId}
        listData={{ status: BillStatus.APPROVED }}
        onValueChange={() =>
          form.setValue("amount", undefined, { shouldDirty: true })
        }
      />
      {!validBillId ? null : readError ? (
        <ResultBanner variant="danger" title={readError.message}>
          <Button
            type="button"
            variant="outline"
            onClick={() => void read?.refetch()}
          >
            {t("widget.retry")}
          </Button>
        </ResultBanner>
      ) : !summary ? (
        <LoadingBlock message={t("widget.loading")} />
      ) : (
        <AdminFormSection title={t("widget.details")} columns={2}>
          {summary.availableAdvance > 0 && (
            <Div className="col-span-full empty:hidden">
              <BillRuns
                companyId={undefined}
                billIds={[billId]}
                effect="lowers"
              />
            </Div>
          )}
          <Div className="col-span-full">
            <AdvanceFigures
              currency={summary.currency}
              openAmount={summary.openAmount}
              availableAdvance={summary.availableAdvance}
              openLabel={(amount) => t("widget.open", { amount })}
              availableLabel={(amount) => t("widget.available", { amount })}
            />
          </Div>
          {canApply ? (
            <>
              <NumberFieldWidget
                fieldName="amount"
                presentation="money"
                currency={currency}
                field={withValue(field.children.amount, undefined, null)}
              />
              <DateFieldWidget
                fieldName="appliedAt"
                utcCalendarDay
                localizedDate
                field={withValue(field.children.appliedAt, undefined, null)}
              />
            </>
          ) : (
            <Div className="col-span-full">
              <ResultBanner
                variant="info"
                title={
                  summary.hasSupplier
                    ? t("widget.noAdvanceTitle")
                    : t("errors.noSupplier")
                }
                message={
                  summary.hasSupplier ? t("widget.noAdvanceMessage") : undefined
                }
              />
            </Div>
          )}
        </AdminFormSection>
      )}
    </AdminForm>
  );
}
