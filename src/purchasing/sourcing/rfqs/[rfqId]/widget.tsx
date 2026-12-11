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
  const intlLocale = toIntlLocale(useWidgetLocale());
  const { push } = useWidgetNavigation();

  if (!data) {
    return (
      <AdminForm title={t("rfqs.detail.title")}>
        <Div />
      </AdminForm>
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

  return (
    <AdminForm
      width="wide"
      title={`${rfq.rfqNumber} ${rfq.title}`}
      description={t("rfqs.detail.description")}
      primaryAction={
        rfq.quoted > 0 ? (
          <Button size="sm" onClick={openCompare}>
            {open ? t("rfqs.detail.compareAndAward") : t("rfqs.detail.compare")}
          </Button>
        ) : undefined
      }
      secondaryActions={
        <Div className="flex flex-wrap gap-2">
          {open && data.canBuy ? (
            <Button size="sm" variant="outline" onClick={openInvite}>
              {t("rfqs.detail.invite")}
            </Button>
          ) : null}
          {rfq.purchaseOrderId ? (
            <Button
              size="sm"
              variant="outline"
              onClick={(): void => {
                if (rfq.purchaseOrderId) {
                  openOrder(rfq.purchaseOrderId);
                }
              }}
            >
              {`${t("requisitions.detail.openOrder")} ${rfq.purchaseOrderNumber ?? ""}`}
            </Button>
          ) : null}
        </Div>
      }
    >
      <DetailGrid columns={3}>
        <DetailField
          label={t("fields.status")}
          value={cellPill(rfq.status, t(rfq.status), rfqVariant(rfq.status))}
        />
        <DetailField
          label={t("fields.responseDue")}
          value={rfq.responseDue ?? "-"}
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
              vendor.leadTimeDays === null ? "-" : String(vendor.leadTimeDays),
            valid: vendor.validUntil ?? "-",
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
    </AdminForm>
  );
}
