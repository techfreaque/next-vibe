"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { TravelOrderSummary, useTravelOrder } from "../../shared/order-summary";
import type definition from "./definition";

export function TravelOrderWithdrawWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { order } = useTravelOrder(form.watch("orderId"));
  return (
    <AdminForm
      title={t("withdraw.title")}
      description={t("withdraw.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "withdraw.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={t("withdraw.success")}
            message={`${data.order.orderNumber}, ${data.order.destination}`}
          />
        ) : undefined
      }
    >
      {order ? <TravelOrderSummary order={order} /> : null}
      {order?.expenseReportId ? (
        <ResultBanner variant="info" title={t("withdraw.receiptsStay")} />
      ) : null}
    </AdminForm>
  );
}
