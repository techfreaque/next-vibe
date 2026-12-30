"use client";

import {
  formatCurrency,
  formatDate,
} from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { SectionGroup } from "next-vibe/ui/components/section-group";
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
        title={t("widget.paymentDetailTitle")}
        state={
          response?.success === false
            ? {
                kind: "error",
                title: t("widget.paymentDetailTitle"),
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
      title={t("widget.paymentDetailTitle")}
      subtitle={row.userEmail}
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
      summary={[
        {
          key: "amount",
          label: t("response.amount"),
          value: money(row.amount),
        },
        {
          key: "kind",
          label: t("response.kind"),
          value: row.kind ? t(row.kind) : t("widget.setup"),
        },
      ]}
    >
      <DetailGrid columns={3}>
        <DetailField
          label={t("response.createdAt")}
          value={formatDate(new Date(row.createdAt), locale, "PP p")}
        />
        <DetailField label={t("response.provider")} value={t(row.provider)} />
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
            value={formatDate(new Date(row.refundedAt), locale, "PP pp")}
          />
        )}
      </DetailGrid>
      <SectionGroup
        title={t("widget.paymentReferences")}
        collapsible
        defaultOpen={false}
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
        </DetailGrid>
      </SectionGroup>
      {interactive && (
        <Button
          type="button"
          className="self-start"
          onClick={() =>
            navigate(
              () =>
                import("@/users/view/definition").then(
                  (module) => module.default.GET,
                ),
              { data: { userId: row.userId } },
            )
          }
        >
          {t("widget.customer")}
        </Button>
      )}
    </AdminRecordDetail>
  );
}
