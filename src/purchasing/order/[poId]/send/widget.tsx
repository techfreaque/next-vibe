"use client";

import { buttonVariants } from "next-vibe/ui/components/button";
import { ExternalLink } from "next-vibe/ui/components/link";
import {
  formatDocDate,
  formatMoney,
  formatQuantity,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";
import { z } from "zod";

import { PurchaseOrderStatus } from "../../../enum";
import { PurchaseOrderActionConfirm } from "../../action-confirm";
import type { OrderGetResponseOutput } from "../get/definition";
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
      Preparation={PreparePurchaseEmail}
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

function PreparePurchaseEmail({
  order,
}: {
  order: NonNullable<OrderGetResponseOutput["result"]>;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const t = useWidgetTranslation<typeof definition.POST>();
  const recipient = z.email().safeParse(order.vendorEmail);
  if (!interactive || !recipient.success || order.lines.length === 0) {
    return null;
  }
  const subject = t("deliveryProgress.emailSubject", {
    order: order.poNumber,
  });
  const items = order.lines.map((line) => {
    const quantity = formatQuantity(line.quantity, locale);
    const unitPrice = formatMoney(line.unitPrice, order.currency, locale, 4);
    const description = line.description.replace(/\s+/gu, " ");
    return t("deliveryProgress.emailItem", {
      quantity,
      description,
      unitPrice,
    });
  });
  const total = formatMoney(order.total, order.currency, locale);
  const body = [
    t("deliveryProgress.emailIntro", { order: order.poNumber }),
    "",
    ...items,
    "",
    t("deliveryProgress.emailTotal", { total }),
    ...(order.expectedDeliveryDate
      ? [
          t("deliveryProgress.emailDelivery", {
            date: formatDocDate(order.expectedDeliveryDate, locale),
          }),
        ]
      : []),
  ].join("\n");
  const address = encodeURIComponent(recipient.data).replace("%40", "@");
  return (
    <ExternalLink
      className={buttonVariants({
        variant: "outline",
        className: "self-start",
      })}
      href={`mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}
    >
      {t("deliveryProgress.prepareEmail")}
    </ExternalLink>
  );
}
