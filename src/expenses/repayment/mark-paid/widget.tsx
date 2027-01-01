"use client";

import { Button } from "next-vibe/ui/components/button";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ExpenseReportScope } from "../../enum";
import { useRepaymentFigures } from "../../figures/hooks";
import expenseReports from "../../report/list/definition";
import { ExpensesBackButton } from "../../shared/widget-parts";
import type definition from "./definition";

export function MarkExpenseRepaymentPaidWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const [companyId, employeeId, currency, amount, search, status] = form.watch([
    "companyId",
    "employeeId",
    "currency",
    "expectedAmount",
    "search",
    "status",
  ]);
  const query = useRepaymentFigures(
    { companyId, employeeId, search, status },
    Boolean(companyId && employeeId && !data),
  );
  const balance = !query.isLoadingFresh
    ? query.data?.openRepaymentsByEmployee?.rows.find(
        ({ cells }) => cells.currency === currency,
      )
    : undefined;
  const payee = balance?.cells.employee;
  const amountChanged = Boolean(
    employeeId &&
    currency &&
    !query.isLoadingFresh &&
    query.data &&
    balance?.cells.amount !== amount,
  );
  const c = field.children;
  const openBalances = (): void => {
    if (navigation.canGoBack) {
      navigation.pop();
    } else {
      navigation.replace(expenseReports.GET, {
        data: { companyId, scope: ExpenseReportScope.OPEN_REPAYMENTS },
      });
    }
  };

  return (
    <AdminForm
      title={t("repayment.mark")}
      width="compact"
      description={data ? undefined : t("repayment.explain")}
      backButton={<ExpensesBackButton />}
      stickyPrimaryAction
      primaryAction={
        data ? (
          <Button type="button" onClick={openBalances}>
            {t(ExpenseReportScope.OPEN_REPAYMENTS)}
          </Button>
        ) : (
          <SubmitButtonWidget<typeof definition.POST>
            disabled={query.isLoadingFresh || amountChanged}
            field={{ text: "repayment.mark" }}
          />
        )
      }
    >
      {data ? (
        <ResultBanner
          variant="success"
          title={t("repayment.marked")}
          message={
            currency && amount
              ? t("repayment.markedAmount", {
                  name: data.employeeName,
                  amount: formatMoney(amount, currency, locale),
                })
              : t("repayment.markedDescription")
          }
        />
      ) : (
        <>
          {!companyId && (
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={withValue(c.companyId, undefined, null)}
            />
          )}
          {query.isLoadingFresh && <LoadingBlock />}
          {typeof payee === "string" && (
            <Span className="font-semibold">{payee}</Span>
          )}
          {amountChanged && (
            <ResultBanner variant="warning" title={t("repayment.changed")}>
              <Button type="button" size="sm" onClick={openBalances}>
                {t(ExpenseReportScope.OPEN_REPAYMENTS)}
              </Button>
            </ResultBanner>
          )}
          {query.error && (
            <ResultBanner variant="warning" title={query.error.message} />
          )}
          <EntityPickerFieldWidget
            fieldName="employeeId"
            field={withValue(c.employeeId, undefined, null)}
            listData={{ companyId }}
          />
          <CurrencySelectFieldWidget
            fieldName="currency"
            field={withValue(c.currency, undefined, null)}
          />
          <NumberFieldWidget
            fieldName="expectedAmount"
            presentation="money"
            currency={currency}
            field={withValue(c.expectedAmount, undefined, null)}
          />
        </>
      )}
    </AdminForm>
  );
}
