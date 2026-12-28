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
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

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

  // Show what is left for the chosen employee and type before submitting.
  const balanceOptions = useMemo(
    () => ({
      read: {
        initialState: { employeeId },
        queryOptions: { enabled: employeeId !== "" },
      },
    }),
    [employeeId],
  );
  const balances =
    useEndpoint(balanceDefinition, balanceOptions, logger, user).read?.data
      ?.balances ?? [];
  const balance = balances.find(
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
      <EntityPickerFieldWidget fieldName="employeeId" field={c.employeeId} />
      <EntityPickerFieldWidget fieldName="typeId" field={c.typeId} />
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
