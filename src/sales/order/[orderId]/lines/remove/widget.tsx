"use client";

import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { SalesOrderStatus } from "../../../../enum";
import { SalesOrderActionPage } from "../../../shared/action-confirm";
import type definition from "./definition";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function SalesOrderLineRemoveWidget(_props: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const orderId = form?.watch("orderId") ?? "";
  const lineId = form?.watch("lineId") ?? "";

  return (
    <SalesOrderActionPage
      orderId={orderId}
      title={t("orderLineRemove.title")}
      consequence={t("orderLineRemove.widget.consequence")}
      tone="warning"
      allowed={(order) =>
        order.status === SalesOrderStatus.DRAFT &&
        order.lines.some((line) => line.id === lineId)
      }
      blockedMessage={t("errors.notDraft")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "orderLineRemove.widget.submit" }}
        />
      }
      done={data?.order !== undefined}
      doneTitle={t("orderLineRemove.success.title")}
      doneMessage={t("orderLineRemove.success.description")}
    >
      {(order) =>
        order.lines.find((line) => line.id === lineId)?.description ?? null
      }
    </SalesOrderActionPage>
  );
}
