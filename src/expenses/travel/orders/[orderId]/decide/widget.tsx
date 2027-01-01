"use client";

import { Button } from "next-vibe/ui/components/button";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import {
  TravelDecision,
  type TravelDecisionDB,
  TravelTransport,
} from "../../../enum";
import { TravelOrderSummary, useTravelOrder } from "../../shared/order-summary";
import { TripPaybackView } from "../../shared/trip-payback";
import type definition from "./definition";

export function TravelOrderDecideWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const interactive = useWidgetIsInteractive();
  const form = useWidgetForm<typeof definition.POST>();
  const submit = useWidgetOnSubmit();
  const disabled = useWidgetDisabled();
  const { order } = useTravelOrder(form.watch("orderId"));
  const c = field.children;
  const decide = (decision: (typeof TravelDecisionDB)[number]): void => {
    form.setValue("decision", decision, { shouldDirty: true });
    submit?.();
  };
  return (
    <AdminForm
      title={t("decide.title")}
      description={t("decide.description")}
      primaryAction={
        interactive ? (
          <Button
            type="button"
            disabled={disabled}
            onClick={() => decide(TravelDecision.APPROVE)}
          >
            {t(TravelDecision.APPROVE)}
          </Button>
        ) : (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "decide.submit" }}
          />
        )
      }
      secondaryActions={
        interactive ? (
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={() => decide(TravelDecision.REJECT)}
          >
            {t(TravelDecision.REJECT)}
          </Button>
        ) : undefined
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={`${data.order.orderNumber}: ${t(data.order.status)}`}
            message={`${data.order.employeeName}, ${data.order.destination}`}
          />
        ) : undefined
      }
    >
      {order ? (
        <>
          <TravelOrderSummary order={order} />
          <TripPaybackView
            payback={order.payback}
            currency={order.currency}
            person={{ name: order.employeeName }}
            companyCar={order.transport === TravelTransport.COMPANY_VEHICLE}
          />
        </>
      ) : null}
      {interactive ? null : (
        <SelectFieldWidget fieldName="decision" field={c.decision} />
      )}
      <TextFieldWidget fieldName="note" field={c.note} />
    </AdminForm>
  );
}
