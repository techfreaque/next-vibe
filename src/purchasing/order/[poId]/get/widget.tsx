"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button, type ButtonMouseEvent } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
  formatPercent,
  formatQuantity,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { RecordStageActions } from "next-vibe/unified-ui/templates/record/declared-status";
import { useDeclaredRecordStatusShown } from "next-vibe/unified-ui/templates/record/declared-status-context";
import {
  RecordFieldGroup,
  RecordFieldGroups,
  RecordSheet,
} from "next-vibe/unified-ui/templates/record/form-view";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

import { RecordAttachmentsPanel } from "@/documents/attachment/list/widget";
import { AttachmentRecordType } from "@/documents/enum";
import { OrderLinesTable } from "@/finance/order-lines-table";
import warehouseGetDefinition from "@/inventory/warehouse/[warehouseId]/get/definition";
import { scopedTranslation as productsTranslation } from "@/products/i18n";

import {
  PURCHASE_ORDER_AWAITING_DELIVERY_STATUSES,
  PURCHASE_ORDER_BILLABLE_STATUSES,
  PurchaseOrderStatus,
} from "../../../enum";
import { isPurchaseDeliveryOverdue, purchaseOrderStatus } from "../../status";
import type definition from "./definition";

type Order = NonNullable<
  (typeof definition.GET)["types"]["ResponseOutput"]["result"]
>;

// Only DRAFT and SENT can be cancelled
const CANCELLABLE_STATUSES = new Set<string>([
  PurchaseOrderStatus.DRAFT,
  PurchaseOrderStatus.SENT,
]);
const RECEIVABLE_STATUSES = new Set<string>(
  PURCHASE_ORDER_AWAITING_DELIVERY_STATUSES,
);

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function OrderGetWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const statusbarShown = useDeclaredRecordStatusShown();

  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const warehouseId = data?.result?.deliveryWarehouseId ?? "";
  const warehouseOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { warehouseId },
        queryOptions: { enabled: warehouseId !== "" },
      },
    }),
    [warehouseId],
  );
  const warehouse = useEndpoint(
    warehouseGetDefinition,
    warehouseOptions,
    logger,
    user,
  ).read?.data?.result;

  if (!data?.result) {
    return (
      <Div className="max-w-2xl mx-auto w-full px-4 pt-8 pb-6 flex flex-col gap-4">
        <EntityPickerFieldWidget fieldName="poId" field={field.children.poId} />
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "orderGet.get.widget.select" as const }}
        />
      </Div>
    );
  }

  const { result } = data;

  const openSupplier = (): void => {
    void import("@/contacts/partner/[partnerId]/get/definition").then((def) =>
      navigation.push(def.default.GET, {
        urlPathParams: { partnerId: result.vendorId },
      }),
    );
  };

  const handleSend = (e?: ButtonMouseEvent): void => {
    e?.stopPropagation();
    void (async (): Promise<void> => {
      const def = await import("../send/definition");
      navigation.push(def.default.POST, {
        urlPathParams: { poId: result.id },
        popNavigationOnSuccess: 1,
      });
    })();
  };

  const handleConfirm = (e?: ButtonMouseEvent): void => {
    e?.stopPropagation();
    void (async (): Promise<void> => {
      const def = await import("../confirm/definition");
      navigation.push(def.default.POST, {
        urlPathParams: { poId: result.id },
        popNavigationOnSuccess: 1,
      });
    })();
  };

  const handleReceive = (e?: ButtonMouseEvent): void => {
    e?.stopPropagation();
    void (async (): Promise<void> => {
      const def = await import("../receive/definition");
      navigation.push(def.default.POST, {
        urlPathParams: { poId: result.id },
      });
    })();
  };

  const handleConvertToBill = (e?: ButtonMouseEvent): void => {
    e?.stopPropagation();
    void Promise.all([
      import("../convert-to-bill/definition"),
      import("@/payment/bill/[billId]/get/definition"),
    ]).then(([{ default: convert }, { default: bill }]) =>
      navigation.push(convert.POST, {
        urlPathParams: { poId: result.id },
        replaceOnSuccess: {
          endpoint: bill.GET,
          getUrlPathParams: ({ result: draft }) => ({ billId: draft.billId }),
        },
      }),
    );
  };

  const handleCancel = (e: ButtonMouseEvent): void => {
    e.stopPropagation();
    void (async (): Promise<void> => {
      const def = await import("../cancel/definition");
      navigation.push(def.default.POST, {
        urlPathParams: { poId: result.id },
        popNavigationOnSuccess: 1,
      });
    })();
  };

  const handleEdit = (e: ButtonMouseEvent): void => {
    e.stopPropagation();
    void (async (): Promise<void> => {
      const def = await import("../update/definition");
      navigation.push(def.default.PATCH, {
        urlPathParams: { poId: result.id },
        popNavigationOnSuccess: 1,
      });
    })();
  };

  const handleAddLine = (e: ButtonMouseEvent): void => {
    e.stopPropagation();
    void (async (): Promise<void> => {
      const def = await import("../../line/add/definition");
      navigation.push(def.default.POST, {
        data: { poId: result.id },
        popNavigationOnSuccess: 1,
      });
    })();
  };

  const handleRemoveLine = (lineId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../../line/remove/definition");
      navigation.push(def.default.POST, {
        data: { poId: result.id, lineId },
        renderInModal: true,
      });
    })();
  };

  const handleViewBill = (e: ButtonMouseEvent): void => {
    e.stopPropagation();
    const billId = result.billId;
    if (!billId) {
      return;
    }
    void (async (): Promise<void> => {
      const def = await import("@/payment/bill/[billId]/get/definition");
      navigation.push(def.default.GET, {
        urlPathParams: { billId },
      });
    })();
  };

  const status = purchaseOrderStatus(result.status, t);
  const overdue = isPurchaseDeliveryOverdue(
    result.expectedDeliveryDate,
    result.status,
  );
  const preciseCost = result.lines.some(
    (line) => Math.round(line.unitPrice * 10_000) % 100 !== 0,
  );

  // A statusbar stage runs the same action as its button.
  const canAct = interactive && !responseOnly;
  const draft = result.status === PurchaseOrderStatus.DRAFT;
  const sent = result.status === PurchaseOrderStatus.SENT;
  const canBill = PURCHASE_ORDER_BILLABLE_STATUSES.some(
    (billableStatus) => billableStatus === result.status,
  );
  const unbilled = result.lines.some(
    (line) =>
      Math.min(line.quantityReceived, line.quantity) > line.quantityBilled,
  );
  const receive =
    canAct && RECEIVABLE_STATUSES.has(result.status)
      ? (): void => handleReceive()
      : undefined;

  const supplier =
    canAct && result.vendorName ? (
      <Button
        type="button"
        variant="link"
        className="h-auto justify-start p-0 text-left whitespace-normal"
        onClick={openSupplier}
      >
        {result.vendorName}
      </Button>
    ) : (
      result.vendorName
    );
  const expected = result.expectedDeliveryDate ? (
    <Span className={overdue ? "font-medium text-destructive" : undefined}>
      {formatDocDate(result.expectedDeliveryDate, locale)}
      {overdue ? ` ${t("orderGet.get.widget.overdue")}` : ""}
    </Span>
  ) : null;

  return (
    <WidgetShell layout="page" className="mx-auto w-full max-w-7xl">
      <RecordStageActions
        actions={{
          [PurchaseOrderStatus.SENT]:
            canAct && draft && result.lines.length > 0
              ? () => handleSend()
              : undefined,
          [PurchaseOrderStatus.CONFIRMED]:
            canAct && sent ? () => handleConfirm() : undefined,
          [PurchaseOrderStatus.PARTIALLY_RECEIVED]: receive,
          [PurchaseOrderStatus.RECEIVED]: receive,
          [PurchaseOrderStatus.BILLED]:
            canAct && canBill && unbilled
              ? () => handleConvertToBill()
              : undefined,
        }}
      />
      <WidgetHeader
        size="page"
        title={result.poNumber}
        titleAccessory={
          statusbarShown ? undefined : (
            <StatusPill status={status.label} variant={status.variant} />
          )
        }
        subtitle={result.vendorName ?? undefined}
        backButton={
          navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
              className="-ml-1 gap-1.5 self-start"
            >
              <ChevronLeft className="h-4 w-4" />
              {t("orderGet.get.widget.back")}
            </Button>
          ) : undefined
        }
        actions={
          interactive && !responseOnly ? (
            <Div className="flex flex-wrap items-center gap-2 @md:justify-end">
              {draft && result.lines.length > 0 && (
                <Button type="button" onClick={handleSend}>
                  {t("orderGet.get.widget.send")}
                </Button>
              )}
              {receive && (
                <Button type="button" onClick={handleReceive}>
                  {t("orderGet.get.widget.receive")}
                </Button>
              )}
              {CANCELLABLE_STATUSES.has(result.status) && (
                <Button
                  type="button"
                  variant="outline"
                  className="text-destructive"
                  onClick={handleCancel}
                >
                  {t("orderGet.get.widget.cancel")}
                </Button>
              )}
              {draft && (
                <Button type="button" variant="outline" onClick={handleEdit}>
                  {t("orderGet.get.widget.edit")}
                </Button>
              )}
              {draft && (
                <Button
                  type="button"
                  variant={result.lines.length === 0 ? "default" : "outline"}
                  onClick={handleAddLine}
                >
                  {t("orderGet.get.widget.addLine")}
                </Button>
              )}
              {sent && (
                <Button type="button" variant="outline" onClick={handleConfirm}>
                  {t("orderGet.get.widget.confirm")}
                </Button>
              )}
              {canBill && unbilled && (
                <Button
                  type="button"
                  variant={receive ? "outline" : "default"}
                  onClick={handleConvertToBill}
                >
                  {t("orderGet.get.widget.convertToBill")}
                </Button>
              )}
              {result.billId ? (
                <Button
                  type="button"
                  variant={receive || unbilled ? "outline" : "default"}
                  onClick={handleViewBill}
                >
                  {t("orderGet.get.widget.viewBill")}
                </Button>
              ) : null}
            </Div>
          ) : undefined
        }
      />

      <Div className="@container/rf grid min-w-0 items-start gap-4 @4xl:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
        <RecordSheet>
          {(draft ||
            sent ||
            result.status === PurchaseOrderStatus.CONFIRMED) && (
            <ResultBanner
              variant="info"
              title={t(
                draft
                  ? "deliveryProgress.draftSaved"
                  : sent
                    ? "deliveryProgress.sentRecorded"
                    : "deliveryProgress.supplierAccepted",
              )}
            />
          )}
          <PurchaseLines
            order={result}
            onRemove={canAct && draft ? handleRemoveLine : undefined}
          />
          <RecordFieldGroups>
            <RecordFieldGroup
              fields={[
                {
                  id: "supplier",
                  label: t("orderCreate.post.widget.sectionSupplier"),
                  value: supplier,
                },
                {
                  id: "ordered",
                  label: t("orderGet.get.response.createdAt"),
                  value: formatDocDate(result.createdAt, locale),
                },
              ]}
            />
            <RecordFieldGroup
              fields={[
                {
                  id: "expected",
                  label: t("orderGet.get.response.expectedDeliveryDate"),
                  value: expected,
                },
                {
                  id: "warehouse",
                  label: t("orderGet.get.response.deliveryWarehouseId"),
                  value: warehouse?.name,
                },
              ]}
            />
          </RecordFieldGroups>
          {preciseCost && (
            <Span className="text-xs text-muted-foreground">
              {t("orderGet.get.widget.precision")}
            </Span>
          )}
          {/* Receipt history */}
          {result.receipts.length > 0 && (
            <Div>
              <Span className="text-sm font-medium block mb-2">
                {t("orderGet.get.widget.receiptsHeader")}
              </Span>
              <Div className="flex flex-col gap-1">
                {result.receipts.map((receipt) => (
                  <Div
                    key={receipt.id}
                    className="flex flex-col gap-1 rounded border p-2 text-sm"
                  >
                    <Span>
                      {new Intl.DateTimeFormat(stableIntlLocale(locale), {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(receipt.receivedAt))}
                    </Span>
                    {receipt.lines.map((line) => (
                      <Div
                        key={line.poLineId}
                        className="flex justify-between gap-2 text-muted-foreground"
                      >
                        <Span>
                          {
                            result.lines.find(({ id }) => id === line.poLineId)
                              ?.description
                          }
                        </Span>
                        <Span className="tabular-nums">
                          {new Intl.NumberFormat(stableIntlLocale(locale), {
                            maximumFractionDigits: 4,
                          }).format(line.quantityReceived)}
                        </Span>
                      </Div>
                    ))}
                    {receipt.notes ? (
                      <Span className="text-muted-foreground">
                        {receipt.notes}
                      </Span>
                    ) : null}
                  </Div>
                ))}
              </Div>
            </Div>
          )}

          {result.notes ? (
            <Span className="border-t pt-3 text-sm whitespace-pre-wrap text-muted-foreground">
              {result.notes}
            </Span>
          ) : null}
          {result.billId ? (
            <Span className="border-t pt-3 text-sm text-muted-foreground">
              {t("orderGet.get.widget.billCreated")}
            </Span>
          ) : null}
        </RecordSheet>
        {canAct ? (
          <RecordAttachmentsPanel
            companyId={result.companyId}
            recordType={AttachmentRecordType.PURCHASE_ORDER}
            recordId={result.id}
          />
        ) : null}
      </Div>
    </WidgetShell>
  );
}

export function PurchaseLines({
  order,
  onRemove,
}: {
  order: Order;
  onRemove?: (lineId: string) => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { t: products } = productsTranslation.scopedT(locale);
  const money = (amount: number): string =>
    formatMoney(amount, order.currency, locale);
  const labels = {
    tax: products("documentLine.taxRate"),
    received: t("orderGet.get.response.lineQuantityReceived"),
  };
  return (
    <OrderLinesTable
      nameLabel={t("orderGet.get.widget.colDescription")}
      netLabel={products("documentLine.net")}
      empty={t("orderGet.get.widget.noLines")}
      columns={[
        { id: "quantity", label: t("orderGet.get.response.lineQuantity") },
        { id: "price", label: t("orderGet.get.response.lineUnitPrice") },
        { id: "tax", label: labels.tax },
        { id: "received", label: labels.received },
      ]}
      lines={order.lines.map((line) => {
        const amount = formatQuantity(line.quantity, locale);
        const price = money(line.unitPrice);
        const tax = formatPercent(line.taxRate, locale);
        const received = `${formatQuantity(line.quantityReceived, locale)}/${amount}`;
        const remaining =
          Math.round((line.quantity - line.quantityReceived) * 10_000) / 10_000;
        const open = RECEIVABLE_STATUSES.has(order.status) && remaining > 0;
        return {
          id: line.id,
          description: line.description,
          net: money(line.lineTotal - line.taxAmount),
          cells: [
            { id: "quantity", text: amount },
            { id: "price", text: price },
            { id: "tax", text: tax },
            {
              id: "received",
              text: line.quantityReceived > 0 ? received : "-",
              done: line.quantityReceived >= line.quantity,
            },
          ],
          summary: [
            `${amount} \u00D7 ${price}`,
            `${labels.tax} ${tax}`,
            ...(line.quantityReceived > 0
              ? [`${labels.received} ${received}`]
              : []),
          ].join(" · "),
          remarks: [
            ...(open && line.outstandingValue !== undefined
              ? [
                  {
                    id: "delivery",
                    text: t("deliveryProgress.stillComing", {
                      quantity: formatQuantity(remaining, locale),
                      amount: money(line.outstandingValue),
                    }),
                  },
                ]
              : []),
            ...(line.expectedVendorTierUnitPrice === undefined
              ? []
              : [
                  {
                    id: "tier",
                    warning: true,
                    text: t("orderGet.get.widget.vendorTierDifference", {
                      order: money(line.unitPrice),
                      tier: money(line.expectedVendorTierUnitPrice),
                    }),
                  },
                ]),
          ],
        };
      })}
      totals={[
        {
          id: "net",
          label: t("orderGet.get.response.subtotal"),
          value: money(order.subtotal),
        },
        {
          id: "tax",
          label: t("orderGet.get.response.taxAmount"),
          value: money(order.taxAmount),
        },
        {
          id: "total",
          label: t("orderGet.get.response.total"),
          value: money(order.total),
        },
      ]}
      removeLabel={t("orderLineRemove.post.titleShort")}
      onRemove={onRemove}
    />
  );
}
