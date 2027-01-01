"use client";

import { Button } from "next-vibe/ui/components/button";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { Summary } from "next-vibe/ui/components/summary";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FileBox } from "next-vibe/unified-ui/widgets/form-fields/file-field/file-box";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { type JSX, useEffect, useMemo } from "react";

import { currentAccountingDay } from "@/chart-of-accounts/shared/calendar-date";
import { ATTACHMENT_ACCEPT } from "@/documents/attachment/shared/limits";
import { useFileReader } from "@/documents/attachment/shared/use-file-reader";
import { DocumentField } from "@/finance/document-form";

import { ExpensePaidBy, ExpenseReportStatus } from "../../enum";
import {
  ExpensesBackButton,
  SubmittedExpenseHandoff,
} from "../../shared/widget-parts";
import expenseSubmit from "../[reportId]/submit/definition";
import expenseReports from "../list/definition";
import { ExpenseReportPrerequisite } from "../list/widget";
import type definition from "./definition";

export function ExpenseReportCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const companyId = form?.watch("companyId");
  const onSubmit = useWidgetOnSubmit();
  const saving = useWidgetIsSubmitting();
  const receiptError = form.formState.errors.receiptBase64?.message;
  const [currency, expenseDate, paidBy, taxRate, travelOrderId] = form.watch([
    "currency",
    "expenseDate",
    "paidBy",
    "taxRate",
    "travelOrderId",
  ]);
  const locale = useWidgetLocale();
  useEffect(() => {
    if (expenseDate === undefined) {
      form.setValue("expenseDate", currentAccountingDay());
    }
    if (paidBy === undefined) {
      form.setValue("paidBy", ExpensePaidBy.EMPLOYEE);
    }
    if (taxRate === undefined) {
      form.setValue("taxRate", 0);
    }
  }, [expenseDate, form, paidBy, taxRate]);
  const receipt = useFileReader((file) => {
    form.clearErrors("receiptBase64");
    form.setValue("receiptBase64", file?.contentBase64);
    form.setValue("receiptName", file?.filename);
    form.setValue("receiptType", file?.mimeType);
  });
  const c = field.children;
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const submission = useApiMutation(
    expenseSubmit.POST,
    logger,
    user,
    expenseSubmit.POST.options?.mutationOptions,
  );
  const readinessOptions = useMemo(
    () => ({
      read: {
        initialState: { companyId, pageSize: 1 },
        queryOptions: { enabled: interactive && Boolean(companyId) && !data },
      },
    }),
    [companyId, data, interactive],
  );
  const readiness = useEndpoint(
    expenseReports,
    readinessOptions,
    logger,
    user,
  ).read;
  const reportAccess =
    readiness?.data?.selectedCompanyId === companyId
      ? readiness?.data
      : undefined;

  const openReport = (): void => {
    const id = data?.report.id;
    if (!id) {
      return;
    }
    void import("../[reportId]/get/definition").then((def) =>
      navigation.replace(def.default.GET, { urlPathParams: { reportId: id } }),
    );
  };

  const backToTrip = (orderId: string): void => {
    if (navigation.canGoBack) {
      navigation.pop();
      return;
    }
    void import("@/expenses/travel/orders/[orderId]/get/definition").then(
      (def) =>
        navigation.replace(def.default.GET, { urlPathParams: { orderId } }),
    );
  };

  if (data !== undefined) {
    const { report } = data;
    const ready = report.total > 0 && data.receiptSaved === true;
    const submitted =
      report.status === ExpenseReportStatus.SUBMITTED ||
      (submission.data?.success === true &&
        submission.data.data.report.id === report.id);
    // A trip's receipts are sent together with its allowance.
    const canSend = ready && !submitted && !travelOrderId;
    const continueReport = (): void => {
      if (canSend) {
        submission.mutate({ urlPathParams: { reportId: report.id } });
      } else {
        openReport();
      }
    };
    return (
      <AdminForm
        title={report.title}
        overrideTitle
        backButton={<ExpensesBackButton />}
        primaryAction={
          <Button
            type="button"
            disabled={submission.isPending}
            onClick={
              travelOrderId ? () => backToTrip(travelOrderId) : continueReport
            }
          >
            {t(
              travelOrderId
                ? "trip.back"
                : canSend
                  ? "widget.submit"
                  : "widget.openReport",
            )}
          </Button>
        }
        secondaryActions={
          (canSend || travelOrderId) && (
            <Button type="button" variant="outline" onClick={openReport}>
              {t("widget.openReport")}
            </Button>
          )
        }
      >
        <ResultBanner
          variant="success"
          title={
            submitted
              ? t("submit.success.title")
              : report.total > 0
                ? t("create.widget.savedAmount", {
                    amount: formatMoney(
                      // A trip's report can hold earlier receipts too.
                      (travelOrderId && form.getValues("amount")) ||
                        report.total,
                      report.currency,
                      locale,
                    ),
                  })
                : t("create.success.title")
          }
          message={t(
            submitted
              ? "submit.success.description"
              : ready
                ? travelOrderId
                  ? "create.widget.savedForTrip"
                  : "create.widget.savedReady"
                : report.total > 0
                  ? "create.widget.savedNeedsReceipt"
                  : data.receiptSaved
                    ? "create.widget.savedNeedsAmount"
                    : "create.success.description",
          )}
        />
        {submitted && <SubmittedExpenseHandoff reportId={report.id} />}
        {submission.error && (
          <ResultBanner
            variant="warning"
            title={t("errors.conflict.title")}
            message={submission.error.message}
          />
        )}
        {data.sendProblem && (
          <ResultBanner
            variant="warning"
            title={t("create.widget.submit")}
            message={data.sendProblem}
          />
        )}
        {data.receiptProblem && (
          <ResultBanner
            variant="warning"
            title={t("create.widget.receipt")}
            message={data.receiptProblem}
          />
        )}
      </AdminForm>
    );
  }

  if (interactive && companyId && !reportAccess?.canCreate) {
    const response = readiness?.response;
    return (
      <AdminForm title={t("create.title")} backButton={<ExpensesBackButton />}>
        {reportAccess?.canWrite ? (
          <ExpenseReportPrerequisite data={reportAccess} />
        ) : reportAccess ? (
          <ResultBanner
            variant="warning"
            title={t("errors.forbidden.title")}
            message={t("errors.forbidden.description")}
          />
        ) : response?.success === false ? (
          <ResultBanner variant="warning" title={response.message}>
            <Button
              type="button"
              size="sm"
              onClick={() => void readiness?.refetch()}
            >
              {t("widget.retry")}
            </Button>
          </ResultBanner>
        ) : (
          <LoadingBlock message={t("widget.loading")} />
        )}
      </AdminForm>
    );
  }

  const save = (send: boolean): void => {
    if (send) {
      const amount = form.getValues("amount");
      if (amount === undefined) {
        form.setError(
          "amount",
          { message: t("create.widget.amountHelp") },
          { shouldFocus: true },
        );
        return;
      }
      if (!form.getValues("receiptBase64")) {
        form.setError("receiptBase64", {
          message: t("create.widget.receiptRequired"),
        });
        return;
      }
    }
    form.clearErrors();
    form.setValue("sendForApproval", send);
    onSubmit?.();
  };
  const dateField = (
    <DateFieldWidget
      fieldName="expenseDate"
      utcCalendarDay
      localizedDate
      field={withValue(c.expenseDate, undefined, null)}
    />
  );
  return (
    <AdminForm
      title={t(travelOrderId ? "create.widget.tripTitle" : "create.title")}
      overrideTitle={Boolean(travelOrderId)}
      backButton={<ExpensesBackButton />}
      width="compact"
      stickyPrimaryAction
      primaryAction={
        <Button
          type="button"
          disabled={saving || receipt.pending || Boolean(receipt.problem)}
          onClick={() => save(!travelOrderId)}
        >
          {t(
            travelOrderId ? "create.widget.saveReceipt" : "create.widget.send",
          )}
        </Button>
      }
    >
      <DocumentField
        label={t("create.widget.receipt")}
        error={
          receipt.problem
            ? t(
                receipt.problem === "tooLarge"
                  ? "create.widget.receiptTooLarge"
                  : "create.widget.receiptUnreadable",
              )
            : receiptError
        }
      >
        <FileBox
          aria-label={t("create.widget.receipt")}
          aria-invalid={Boolean(receipt.problem || receiptError)}
          accept={ATTACHMENT_ACCEPT}
          onFiles={([file]) => receipt.pick(file)}
        />
      </DocumentField>
      <NumberFieldWidget
        fieldName="amount"
        presentation="money"
        currency={currency}
        field={withValue(c.amount, undefined, null)}
      />
      <TextFieldWidget
        fieldName="title"
        field={withValue(c.title, undefined, null)}
      />
      {travelOrderId && dateField}
      {!travelOrderId && (!interactive || reportAccess?.canFileForOthers) && (
        <EntityPickerFieldWidget
          fieldName="employeeId"
          field={withValue(
            {
              ...c.employeeId,
              label: "create.widget.forWhom",
              emptyLabel: reportAccess?.canFileForSelf
                ? "create.widget.forMe"
                : undefined,
            },
            undefined,
            null,
          )}
          listData={companyId ? { companyId } : undefined}
        />
      )}
      {!companyId && (
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={withValue(c.companyId, undefined, null)}
        />
      )}
      <Details className="rounded-md border p-3">
        <Summary className="cursor-pointer text-sm font-medium">
          {t("create.widget.more")}{" "}
          <Span className="ml-2 font-normal text-muted-foreground">
            {t(paidBy ?? ExpensePaidBy.EMPLOYEE)}
          </Span>
        </Summary>
        <Div className="flex flex-col gap-4 pt-4">
          <AdminFormSection title={t("widget.details")} columns={2}>
            {companyId && !travelOrderId && (
              <EntityPickerFieldWidget
                fieldName="companyId"
                field={withValue(c.companyId, undefined, null)}
              />
            )}
            {!travelOrderId && dateField}
            <SelectFieldWidget
              fieldName="paidBy"
              field={withValue(c.paidBy, undefined, null)}
            />
            {!travelOrderId && (
              <CurrencySelectFieldWidget
                fieldName="currency"
                field={withValue(c.currency, undefined, null)}
                emptyIsCompanyCurrency
              />
            )}
            <NumberFieldWidget
              fieldName="taxRate"
              field={withValue(c.taxRate, undefined, null)}
            />
          </AdminFormSection>
          {!travelOrderId && (
            <Button
              type="button"
              variant="outline"
              className="self-start"
              disabled={saving || receipt.pending || Boolean(receipt.problem)}
              onClick={() => save(false)}
            >
              {t("create.widget.submit")}
            </Button>
          )}
        </Div>
      </Details>
    </AdminForm>
  );
}
