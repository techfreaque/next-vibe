"use client";

import { formatCurrency } from "next-vibe/core/i18n/core/localization-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { paymentStatusVariants } from "../enum";
import { formatUtc } from "../list-controls";
import type definition from "./definition";

export function TransactionWidget(): JSX.Element {
  const row = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const interactive = useWidgetIsInteractive();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const navigate = useRelatedEntityNavigation();
  if (!row) {
    return (
      <AdminRecordDetail
        title={t("widget.details")}
        state={
          response?.success === false
            ? {
                kind: "error",
                title: t("widget.details"),
                message: response.message,
              }
            : { kind: "loading", label: t("widget.loading") }
        }
      />
    );
  }
  const money = (amount: number): string =>
    formatCurrency(amount, row.currency, locale);
  return (
    <AdminRecordDetail
      title={row.userEmail}
      subtitle={t("widget.details")}
      status={{
        status: row.status,
        label: t(row.status),
        variant: paymentStatusVariants[row.status],
      }}
      primaryAction={
        interactive && row.refundEligible
          ? {
              key: "refund",
              label: t("widget.refund"),
              onClick: () =>
                navigate(
                  () =>
                    import("../../refund/definition").then(
                      (module) => module.default.POST,
                    ),
                  {
                    data: { transactionId: row.id },
                    renderInModal: true,
                    popNavigationOnSuccess: 1,
                  },
                ),
            }
          : undefined
      }
      secondaryActions={
        interactive
          ? [
              {
                key: "customer",
                label: t("widget.customer"),
                onClick: () =>
                  navigate(
                    () =>
                      import("@/users/view/definition").then(
                        (module) => module.default.GET,
                      ),
                    { data: { userId: row.userId } },
                  ),
              },
            ]
          : undefined
      }
      summary={[
        {
          key: "amount",
          label: t("response.amount"),
          value: money(row.amount),
        },
        {
          key: "provider",
          label: t("response.provider"),
          value: t(row.provider),
        },
        {
          key: "kind",
          label: t("response.kind"),
          value: row.kind ? t(row.kind) : t("widget.setup"),
        },
      ]}
    >
      <DetailGrid columns={3}>
        <DetailField label={t("response.id")} value={row.id} mono copyable />
        <DetailField
          label={t("response.userId")}
          value={row.userId}
          mono
          copyable
        />
        <DetailField
          label={t("response.providerInvoiceId")}
          value={row.providerInvoiceId ?? t("widget.notRecorded")}
          mono
        />
        <DetailField
          label={t("response.createdAt")}
          value={formatUtc(row.createdAt, locale, "PPpp")}
        />
        <DetailField
          label={t("response.updatedAt")}
          value={formatUtc(row.updatedAt, locale, "PPpp")}
        />
        <DetailField
          label={t("response.refundEligible")}
          value={
            row.refundBlock
              ? t(row.refundBlock)
              : t(row.refundEligible ? "widget.refundYes" : "widget.refundNo")
          }
        />
        {row.refundedAmount !== null && (
          <DetailField
            label={t("response.refundedAmount")}
            value={money(row.refundedAmount)}
          />
        )}
        {row.refundedAt && (
          <DetailField
            label={t("response.refundedAt")}
            value={formatUtc(row.refundedAt, locale, "PPpp")}
          />
        )}
      </DetailGrid>
    </AdminRecordDetail>
  );
}
