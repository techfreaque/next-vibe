"use client";

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import { TimeOffUnit } from "../../../enum";

import { HrActionPage } from "../../../shared/action-page";
import { useAmountLabel } from "../../../shared/widget-parts";
import balanceDefinition from "../../balance/definition";
import type definition from "./definition";

export function TimeOffRequestCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const amount = useAmountLabel();
  const c = field.children;
  const employeeId = form?.watch("employeeId") ?? "";
  const typeId = form?.watch("typeId") ?? "";
  const startDate = formatAccountingDateInput(form?.watch("startDate"));
  const year = startDate ? Number(startDate.slice(0, 4)) : undefined;
  const workspaceCompanyId = useToolCompanyId();

  // The balance belongs to the year used when the server checks the request.
  const { data: balanceData } = useApiQuery({
    endpoint: balanceDefinition.GET,
    requestData: { employeeId, year },
    options: {
      enabled: employeeId !== "",
      queryKey: `hr-request-balance:${employeeId}:${year ?? ""}`,
    },
    logger,
    user,
  });
  const companyId = balanceData?.selectedCompanyId ?? workspaceCompanyId;
  const balance = balanceData?.balances.find(
    (row) => row.employeeId === employeeId && row.typeId === typeId,
  );
  const saved = data?.request;

  const submitRequest = (): void => {
    if (!saved) {
      return;
    }
    void import("../[requestId]/submit/definition").then((def) =>
      navigation.push(def.default.POST, {
        urlPathParams: { requestId: saved.id },
      }),
    );
  };

  return (
    <HrActionPage
      title={t("requestCreate.title")}
      description={
        saved
          ? `${saved.employeeName} · ${saved.typeName}: ${amount(saved.amount, saved.unit)}`
          : t("requestCreate.description")
      }
      consequence={t("widget.holidaysHint")}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.saveDraft" }}
        />
      }
      done={saved !== undefined}
      doneTitle={t("requestCreate.success.title")}
      doneMessage={t("requestCreate.success.description")}
      doneAction={{ label: t("widget.submit"), onClick: submitRequest }}
    >
      <EntityPickerFieldWidget
        fieldName="employeeId"
        field={c.employeeId}
        listData={
          workspaceCompanyId ? { companyId: workspaceCompanyId } : undefined
        }
        onValueChange={() => {
          form?.resetField("typeId", { defaultValue: "" });
          form?.resetField("hours");
        }}
      />
      <EntityPickerFieldWidget
        fieldName="typeId"
        field={c.typeId}
        listData={companyId ? { companyId } : undefined}
      />
      {balance ? (
        <Div className="rounded-sm border bg-muted/30 px-3 py-2 text-sm">
          <Span>
            {balance.remaining === null
              ? t("widget.balanceUnlimited", { type: balance.typeName })
              : t("widget.balanceLeft", {
                  type: balance.typeName,
                  remaining: amount(balance.remaining, balance.unit),
                  pending: amount(balance.pending, balance.unit),
                })}
          </Span>
        </Div>
      ) : null}
      <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-2">
        <DateFieldWidget fieldName="startDate" field={c.startDate} />
        <DateFieldWidget fieldName="endDate" field={c.endDate} />
      </Div>
      {balance?.unit === TimeOffUnit.HOURS ? (
        <NumberFieldWidget
          fieldName="hours"
          field={withValue(c.hours, undefined, null)}
        />
      ) : null}
      <TextareaFieldWidget
        fieldName="reason"
        field={withValue(c.reason, undefined, null)}
      />
    </HrActionPage>
  );
}
