"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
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
  const intlLocale = toIntlLocale(useWidgetLocale());
  const { push } = useWidgetNavigation();

  if (!data) {
    return (
      <AdminForm title={t("requisitions.detail.title")}>
        <Div />
      </AdminForm>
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

  return (
    <AdminForm
      width="wide"
      title={`${requisition.requisitionNumber} ${requisition.title}`}
      description={t("requisitions.detail.description")}
      primaryAction={
        data.canDecide ? (
          <Button
            size="sm"
            onClick={(): void => openDecide(RequisitionDecision.APPROVE)}
          >
            {t("enums.requisitionDecision.approve")}
          </Button>
        ) : data.canConvert ? (
          <Button
            size="sm"
            onClick={(): void => openConvert(ConvertTarget.ORDER)}
          >
            {t("requisitions.detail.toOrder")}
          </Button>
        ) : undefined
      }
      secondaryActions={
        <Div className="flex flex-wrap gap-2">
          {data.canDecide ? (
            <Button
              size="sm"
              variant="outline"
              onClick={(): void => openDecide(RequisitionDecision.REJECT)}
            >
              {t("enums.requisitionDecision.reject")}
            </Button>
          ) : null}
          {data.canConvert ? (
            <Button
              size="sm"
              variant="outline"
              onClick={(): void => openConvert(ConvertTarget.RFQ)}
            >
              {t("requisitions.detail.toRfq")}
            </Button>
          ) : null}
          {data.canCancel ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={(): void => openDecide(RequisitionDecision.CANCEL)}
            >
              {t("enums.requisitionDecision.cancel")}
            </Button>
          ) : null}
          {requisition.purchaseOrderId ? (
            <Button
              size="sm"
              variant="outline"
              onClick={(): void => {
                if (requisition.purchaseOrderId) {
                  openOrder(requisition.purchaseOrderId);
                }
              }}
            >
              {`${t("requisitions.detail.openOrder")} ${requisition.purchaseOrderNumber ?? ""}`}
            </Button>
          ) : null}
          {requisition.rfqId ? (
            <Button
              size="sm"
              variant="outline"
              onClick={(): void => {
                if (requisition.rfqId) {
                  openRfq(requisition.rfqId);
                }
              }}
            >
              {`${t("requisitions.detail.openRfq")} ${requisition.rfqNumber ?? ""}`}
            </Button>
          ) : null}
        </Div>
      }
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
          value={requisition.neededBy ?? "-"}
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
              ? `${requisition.decidedBy} · ${requisition.decidedAt?.slice(0, 10) ?? ""}`
              : "-"
          }
        />
      </DetailGrid>
      {requisition.justification ? (
        <ResultBanner
          variant="info"
          title={t("fields.justification")}
          message={requisition.justification}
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
    </AdminForm>
  );
}
