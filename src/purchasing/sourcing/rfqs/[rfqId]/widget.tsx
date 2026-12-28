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

import { RfqStatus, RfqVendorStatus } from "../../enum";
import {
  cellButton,
  cellPill,
  rfqVariant,
  rfqVendorVariant,
} from "../../widget-parts";
import type definition from "./definition";

export function RfqDetailWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const { push } = useWidgetNavigation();

  if (!data) {
    return (
      <AdminRecordDetail
        title={t("rfqs.detail.title")}
        state={{ kind: "loading", label: t("rfqs.detail.title") }}
      />
    );
  }
  const { rfq, lines, vendors } = data;
  const rfqId = rfq.id;
  const open = rfq.status === RfqStatus.OPEN;
  const money = (amount: string): string =>
    formatMoney(amount, rfq.currency, intlLocale);

  const openInvite = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./invite/definition");
      push(def.default.POST, {
        urlPathParams: { rfqId },
        data: { companyId: rfq.companyId },
      });
    })();
  };
  const openQuote = (vendorId: string): void => {
    const vendor = vendors.find((entry) => entry.vendorId === vendorId);
    void (async (): Promise<void> => {
      const def = await import("./quote/definition");
      push(def.default.POST, {
        urlPathParams: { rfqId },
        data: {
          vendorId,
          declined: vendor?.status === RfqVendorStatus.DECLINED || undefined,
          notes: vendor?.notes ?? undefined,
          leadTimeDays: vendor?.leadTimeDays ?? undefined,
          validUntil: vendor?.validUntil ?? undefined,
          prices: lines.map((line) => {
            const quoted = vendor?.prices.find(
              (price) => price.rfqLineId === line.id,
            );
            return {
              rfqLineId: line.id,
              unitPrice: quoted ? Number(quoted.unitPrice) : undefined,
            };
          }),
        },
      });
    })();
  };
  const openCompare = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./compare/definition");
      push(def.default.GET, { urlPathParams: { rfqId } });
    })();
  };
  const openOrder = (poId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("@/purchasing/order/[poId]/get/definition");
      push(def.default.GET, { urlPathParams: { poId } });
    })();
  };

  const compareAction = {
    key: "compare",
    label: open ? t("rfqs.detail.compareAndAward") : t("rfqs.detail.compare"),
    onClick: openCompare,
  };
  const inviteAction = {
    key: "invite",
    label: t("rfqs.detail.invite"),
    onClick: openInvite,
  };
  const canInvite = open && data.canBuy;
  const canCompare = rfq.quoted > 0;

  return (
    <AdminRecordDetail
      wideBody
      title={`${rfq.rfqNumber} ${rfq.title}`}
      subtitle={t("rfqs.detail.description")}
      primaryAction={
        canCompare ? compareAction : canInvite ? inviteAction : undefined
      }
      secondaryActions={[
        ...(canCompare && canInvite ? [inviteAction] : []),
        ...(rfq.purchaseOrderId
          ? [
              {
                key: "order",
                label: `${t("requisitions.detail.openOrder")} ${rfq.purchaseOrderNumber ?? ""}`,
                onClick: (): void => openOrder(rfq.purchaseOrderId ?? ""),
              },
            ]
          : []),
      ]}
    >
      <DetailGrid columns={3}>
        <DetailField
          label={t("fields.status")}
          value={cellPill(rfq.status, t(rfq.status), rfqVariant(rfq.status))}
        />
        <DetailField
          label={t("fields.responseDue")}
          value={rfq.responseDue ? formatDocDate(rfq.responseDue, locale) : "-"}
        />
        <DetailField
          label={t("fields.answers")}
          value={`${rfq.quoted} / ${rfq.invited}`}
        />
        <DetailField
          label={t("fields.awardedVendor")}
          value={rfq.awardedVendorName ?? "-"}
        />
        <DetailField
          label={t("fields.requisitionNumber")}
          value={rfq.requisitionNumber ?? "-"}
        />
        <DetailField label={t("fields.currency")} value={rfq.currency} />
      </DetailGrid>
      {rfq.notes ? (
        <ResultBanner
          variant="info"
          title={t("fields.rfqNotes")}
          message={rfq.notes}
        />
      ) : null}
      {vendors.length === 0 && open ? (
        <ResultBanner variant="info" title={t("rfqs.detail.noVendors")} />
      ) : null}
      {vendors.length > 0 ? (
        <RecordTable
          label={t("fields.vendors")}
          compact={
            <DetailGrid columns={1}>
              {vendors.map((vendor) => (
                <DetailField
                  key={vendor.vendorId}
                  label={vendor.vendorName}
                  value={`${t(vendor.status)}${vendor.quoteTotal ? ` · ${money(vendor.quoteTotal)}` : ""}${vendor.leadTimeDays === null ? "" : ` · ${vendor.leadTimeDays} ${t("fields.leadTimeDays")}`}`}
                />
              ))}
            </DetailGrid>
          }
          columns={[
            { id: "vendor", label: t("fields.vendor") },
            { id: "status", label: t("fields.status") },
            { id: "total", label: t("fields.quoteTotal"), numeric: true },
            { id: "lead", label: t("fields.leadTimeDays"), numeric: true },
            { id: "valid", label: t("fields.validUntil") },
            { id: "action", label: "" },
          ]}
          rows={vendors.map((vendor) => ({
            id: vendor.vendorId,
            cells: {
              vendor: vendor.vendorName,
              status: cellPill(
                vendor.status,
                vendor.revision > 1
                  ? `${t(vendor.status)} (${vendor.revision})`
                  : t(vendor.status),
                rfqVendorVariant(vendor.status),
              ),
              total: vendor.quoteTotal ? money(vendor.quoteTotal) : "-",
              lead:
                vendor.leadTimeDays === null
                  ? "-"
                  : String(vendor.leadTimeDays),
              valid: vendor.validUntil
                ? formatDocDate(vendor.validUntil, locale)
                : "-",
              action:
                open && data.canBuy
                  ? cellButton(
                      vendor.status === RfqVendorStatus.INVITED
                        ? t("rfqs.detail.enterQuote")
                        : t("rfqs.detail.updateQuote"),
                      (): void => openQuote(vendor.vendorId),
                    )
                  : null,
            },
          }))}
        />
      ) : null}
      <RecordTable
        label={t("fields.lines")}
        compact={
          <DetailGrid columns={1}>
            {lines.map((line) => (
              <DetailField
                key={line.id}
                label={line.description}
                value={`${Number(line.quantity)}${line.unit ? ` ${line.unit}` : ""}`}
              />
            ))}
          </DetailGrid>
        }
        columns={[
          { id: "item", label: t("fields.item") },
          { id: "quantity", label: t("fields.quantity"), numeric: true },
          ...vendors
            .filter((vendor) => vendor.status === RfqVendorStatus.QUOTED)
            .map((vendor) => ({
              id: vendor.vendorId,
              label: vendor.vendorName,
              numeric: true,
            })),
        ]}
        rows={lines.map((line) => ({
          id: line.id,
          cells: {
            item: line.description,
            quantity: `${Number(line.quantity)}${line.unit ? ` ${line.unit}` : ""}`,
            ...Object.fromEntries(
              vendors
                .filter((vendor) => vendor.status === RfqVendorStatus.QUOTED)
                .map((vendor) => {
                  const price = vendor.prices.find(
                    (entry) => entry.rfqLineId === line.id,
                  );
                  return [
                    vendor.vendorId,
                    price ? money(price.unitPrice) : "-",
                  ];
                }),
            ),
          },
        }))}
      />
    </AdminRecordDetail>
  );
}
