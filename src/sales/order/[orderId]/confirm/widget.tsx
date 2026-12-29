"use client";

import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { SalesOrderStatus } from "../../../enum";
import { SalesOrderActionPage } from "../../shared/action-confirm";
import type definition from "./definition";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function SalesOrderConfirmWidget(_props: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const orderId =
    useWidgetForm<typeof definition.POST>()?.watch("orderId") ?? "";

  return (
    <SalesOrderActionPage
      orderId={orderId}
      title={t("orderConfirm.title")}
      consequence={t("orderConfirm.widget.consequence")}
      tone="info"
      allowed={(order) =>
        order.status === SalesOrderStatus.DRAFT &&
        order.lines.length > 0 &&
        order.canWrite
      }
      blockedMessage={t("orderConfirm.widget.blocked")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "orderConfirm.title" }}
        />
      }
      done={data?.order !== undefined}
      doneTitle={t("orderConfirm.success.title")}
      doneMessage={t("orderConfirm.success.description")}
    />
  );
}
