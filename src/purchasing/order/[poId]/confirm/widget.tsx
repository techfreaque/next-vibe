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

export function OrderConfirmWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const poId = useWidgetForm<typeof definition.POST>()?.watch("poId") ?? "";

  const eligibleStatuses = [PurchaseOrderStatus.SENT];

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
      title={t("orderConfirm.post.title")}
      consequence={t("orderConfirm.post.widget.consequence")}
      tone="info"
      allowedStatuses={eligibleStatuses}
      blockedMessage={t("orderConfirm.post.widget.blocked")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "orderConfirm.post.title" }}
        />
      }
      done={data?.result !== undefined}
      doneTitle={t("orderConfirm.post.success.title")}
      doneMessage={t("orderConfirm.post.success.description")}
    />
  );
}
