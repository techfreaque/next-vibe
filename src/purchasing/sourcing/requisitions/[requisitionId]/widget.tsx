"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import {
  ConvertTarget,
  RequisitionDecision,
  type RequisitionDecisionDB,
  RequisitionStatus,
} from "../../enum";
import { cellPill, requisitionVariant } from "../../widget-parts";
import type definition from "./definition";

type Decision = (typeof RequisitionDecisionDB)[number];
type Target = (typeof ConvertTarget)[keyof typeof ConvertTarget];

export function RequisitionDetailWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const { push } = useWidgetNavigation();

  if (!data) {
    return (
      <AdminRecordDetail
        title={t("requisitions.detail.title")}
        state={{ kind: "loading", label: t("requisitions.detail.title") }}
      />
    );
  }
  const { requisition, lines } = data;
  const requisitionId = requisition.id;
  const money = (amount: string): string =>
    formatMoney(amount, requisition.currency, intlLocale);

  const openDecide = (decision: Decision): void => {
    void (async (): Promise<void> => {
      const def = await import("./decide/definition");
      push(def.default.POST, {
        urlPathParams: { requisitionId },
        data: { decision },
      });
    })();
  };
  const openConvert = (target: Target): void => {
    void (async (): Promise<void> => {
      const def = await import("./convert/definition");
      push(def.default.POST, {
        urlPathParams: { requisitionId },
        data: {
          target,
          companyId: requisition.companyId,
          vendorId: requisition.suggestedVendorId ?? undefined,
        },
      });
    })();
  };
  const openOrder = (poId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("@/purchasing/order/[poId]/get/definition");
      push(def.default.GET, { urlPathParams: { poId } });
    })();
  };
  const openRfq = (rfqId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../../rfqs/[rfqId]/definition");
      push(def.default.GET, { urlPathParams: { rfqId } });
    })();
  };

  const openDocuments = [
    ...(requisition.purchaseOrderId
      ? [
          {
            key: "order",
            label: `${t("requisitions.detail.openOrder")} ${requisition.purchaseOrderNumber ?? ""}`,
            onClick: (): void => openOrder(requisition.purchaseOrderId ?? ""),
          },
        ]
      : []),
    ...(requisition.rfqId
      ? [
          {
            key: "rfq",
            label: `${t("requisitions.detail.openRfq")} ${requisition.rfqNumber ?? ""}`,
            onClick: (): void => openRfq(requisition.rfqId ?? ""),
          },
        ]
      : []),
  ];

  return (
    <AdminRecordDetail
      wideBody
      title={`${requisition.requisitionNumber} ${requisition.title}`}
      subtitle={
        data.canDecide || data.canConvert
          ? t("requisitions.detail.description")
          : undefined
      }
      primaryAction={
        data.canDecide
          ? {
              key: "approve",
              label: t("enums.requisitionDecision.approve"),
              onClick: (): void => openDecide(RequisitionDecision.APPROVE),
            }
          : data.canConvert
            ? {
                key: "toOrder",
                label: t("requisitions.detail.toOrder"),
                onClick: (): void => openConvert(ConvertTarget.ORDER),
              }
            : undefined
      }
      secondaryActions={[
        ...(data.canDecide
          ? [
              {
                key: "reject",
                label: t("enums.requisitionDecision.reject"),
                onClick: (): void => openDecide(RequisitionDecision.REJECT),
              },
            ]
          : []),
        ...(data.canConvert
          ? [
              {
                key: "toRfq",
                label: t("requisitions.detail.toRfq"),
                onClick: (): void => openConvert(ConvertTarget.RFQ),
              },
            ]
          : []),
        ...openDocuments,
        ...(data.canCancel
          ? [
              {
                key: "cancel",
                label: t("enums.requisitionDecision.cancel"),
                onClick: (): void => openDecide(RequisitionDecision.CANCEL),
              },
            ]
          : []),
      ]}
    >
      <DetailGrid columns={3}>
        <DetailField
          label={t("fields.status")}
          value={cellPill(
            requisition.status,
            t(requisition.status),
            requisitionVariant(requisition.status),
          )}
        />
        <DetailField
          label={t("fields.requestedBy")}
          value={requisition.requestedBy ?? "-"}
        />
        <DetailField
          label={t("fields.neededBy")}
          value={
            requisition.neededBy
              ? formatDocDate(requisition.neededBy, locale)
              : "-"
          }
        />
        <DetailField
          label={t("fields.estimatedTotal")}
          value={money(requisition.estimatedTotal)}
        />
        <DetailField
          label={t("fields.suggestedVendor")}
          value={requisition.suggestedVendorName ?? "-"}
        />
        <DetailField
          label={t("fields.decidedBy")}
          value={
            requisition.decidedBy
              ? `${requisition.decidedBy} · ${requisition.decidedAt ? formatDocDate(requisition.decidedAt, locale) : ""}`
              : "-"
          }
        />
      </DetailGrid>
      {requisition.justification ? (
        <DetailField
          label={t("fields.justification")}
          value={requisition.justification}
        />
      ) : null}
      {requisition.decisionNote ? (
        <ResultBanner
          variant={
            requisition.status === RequisitionStatus.REJECTED
              ? "warning"
              : "info"
          }
          title={t("fields.decisionNote")}
          message={requisition.decisionNote}
        />
      ) : null}
      {requisition.status === RequisitionStatus.SUBMITTED && !data.canDecide ? (
        <ResultBanner variant="info" title={t("requisitions.detail.waiting")} />
      ) : null}
      <RecordTable
        label={t("fields.lines")}
        compact={
          <DetailGrid columns={1}>
            {lines.map((line) => (
              <DetailField
                key={line.id}
                label={line.description}
                value={`${Number(line.quantity)}${line.unit ? ` ${line.unit}` : ""}${line.estimatedUnitPrice ? ` · ${money(line.estimatedUnitPrice)}` : ""}`}
              />
            ))}
          </DetailGrid>
        }
        columns={[
          { id: "item", label: t("fields.item") },
          { id: "quantity", label: t("fields.quantity"), numeric: true },
          { id: "unit", label: t("fields.unit") },
          {
            id: "price",
            label: t("fields.estimatedUnitPrice"),
            numeric: true,
          },
        ]}
        rows={lines.map((line) => ({
          id: line.id,
          cells: {
            item: line.description,
            quantity: String(Number(line.quantity)),
            unit: line.unit ?? "-",
            price: line.estimatedUnitPrice
              ? money(line.estimatedUnitPrice)
              : "-",
          },
        }))}
      />
    </AdminRecordDetail>
  );
}
