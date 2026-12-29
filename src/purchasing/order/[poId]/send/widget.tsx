"use client";

import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { PurchaseOrderStatus } from "../../../enum";
import { PurchaseOrderActionConfirm } from "../../action-confirm";
import type definition from "./definition";

export function OrderSendWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const poId = useWidgetForm<typeof definition.POST>()?.watch("poId") ?? "";

  const eligibleStatuses = [PurchaseOrderStatus.DRAFT];

  return (
    <PurchaseOrderActionConfirm
      poId={poId}
      picker={
        <EntityPickerFieldWidget
          fieldName="poId"
          field={field.children.poId}
          listData={{ eligibleStatuses }}
        />
      }
      title={t("orderSend.post.title")}
      consequence={t("orderSend.post.widget.consequence")}
      tone="info"
      allowedStatuses={eligibleStatuses}
      blockedMessage={t("orderSend.post.widget.blocked")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "orderSend.post.title" }}
        />
      }
      done={data?.result !== undefined}
      doneTitle={t("orderSend.post.success.title")}
      doneMessage={t("orderSend.post.success.description")}
    />
  );
}
