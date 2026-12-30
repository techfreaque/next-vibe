"use client";

import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { DocumentActionConfirm } from "@/finance/document-action-confirm";

import { EstimateStatus } from "../../../enum";
import { useEstimateActionContext } from "../get/hooks";
import type definition from "./definition";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function EstimateAcceptWidget(_props: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const estimateId = form.watch("estimateId");
  const done = data?.success === true;
  const { estimate, loading } = useEstimateActionContext(
    estimateId,
    interactive && !done,
  );
  const orderId = data?.orderId ?? null;
  const openOrder = (): void => {
    if (!orderId) {
      return;
    }
    void import("@/sales/order/[orderId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { orderId } }),
    );
  };
  const unavailable =
    interactive &&
    !loading &&
    estimate &&
    estimate.status !== EstimateStatus.SENT &&
    !(
      estimate.status === EstimateStatus.DRAFT &&
      estimate.partnerId &&
      estimate.lines.length > 0
    );

  return (
    <DocumentActionConfirm
      title={t(estimate?.partnerId ? "widget.createOrder" : "post.title")}
      description={t(
        estimate?.partnerId ? "widget.confirmOrder" : "widget.confirmMessage",
      )}
      backLabel={navigation.canGoBack ? t("widget.cancel") : t("widget.back")}
      closeLabel={t("widget.back")}
      onBack={navigation.canGoBack ? (): void => navigation.pop() : undefined}
      context={
        estimate
          ? {
              number:
                estimate.customerName ??
                estimate.customerEmail ??
                t("widget.total"),
              detail: estimate.title,
              amount: formatMoney(estimate.total, estimate.currency, locale),
              amountLabel: t("widget.total"),
            }
          : null
      }
      loadingText={loading ? t("widget.loading") : null}
      unavailableText={unavailable ? t("widget.unavailable") : null}
      alert={<FormAlertWidget field={{}} />}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{
            text: estimate?.partnerId ? "widget.createOrder" : "widget.submit",
          }}
        />
      }
      success={
        done
          ? {
              title: t("widget.accepted"),
              message: data?.orderNumber
                ? t("widget.orderCreated", { orderNumber: data.orderNumber })
                : undefined,
              primary: orderId
                ? { label: t("widget.openOrder"), onClick: openOrder }
                : undefined,
            }
          : null
      }
    />
  );
}
