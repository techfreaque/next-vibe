"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "next-vibe/ui/components/tabs";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  RecordFieldGroup,
  RecordFieldGroups,
  RecordFormView,
  RecordSheet,
  RecordSheetTitle,
} from "next-vibe/unified-ui/templates/record/form-view";
import { useRecordPage } from "next-vibe/unified-ui/templates/record/page-context";
import { RecordStatusbar } from "next-vibe/unified-ui/templates/record/statusbar";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, type ReactNode, useState } from "react";

import { RecordAttachmentsPanel } from "@/documents/attachment/list/widget";
import { AttachmentRecordType } from "@/documents/enum";

import {
  SalesInvoiceStatus,
  SalesOrderInvoiceKind,
  SalesOrderStatus,
} from "../../../enum";
import {
  SALES_OPEN_STATUSES,
  salesInvoiceStatus,
  salesOrderStatus,
} from "../../status";
import type definition from "./definition";
import type { SalesOrderGetResponseOutput } from "./definition";

type Order = SalesOrderGetResponseOutput;
type Delivery = Order["deliveries"][number];

const STAGES = [
  SalesOrderStatus.DRAFT,
  SalesOrderStatus.CONFIRMED,
  SalesOrderStatus.PARTIALLY_DELIVERED,
  SalesOrderStatus.DELIVERED,
] as const;

function quantity(value: number, locale: string): string {
  return new Intl.NumberFormat(stableIntlLocale(locale), {
    maximumFractionDigits: 4,
  }).format(value);
}

export function SalesOrderGetWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const order = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const interactive = isInteractive && !responseOnly;
  const recordPage = useRecordPage();
  const [note, setNote] = useState<string | null>(null);

  if (!order?.id) {
    return (
      <Div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pt-8 pb-6">
        <EntityPickerFieldWidget
          fieldName="orderId"
          field={field.children.orderId}
        />
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "orderGet.widget.select" as const }}
        />
      </Div>
    );
  }

  const money = (amount: number): string =>
    formatMoney(amount, order.currency, locale);
  const status = salesOrderStatus(order.status, t);
  const invoicing = salesInvoiceStatus(order.invoiceStatus, t);
  const isDraft = order.status === SalesOrderStatus.DRAFT;
  const isOpen = SALES_OPEN_STATUSES.includes(order.status);
  const undelivered = order.lines.some(
    (line) => line.stocked && line.quantityDelivered < line.quantity,
  );
  const nothingDone =
    order.deliveries.length === 0 && order.invoices.length === 0;

  const pushOptions = {
    urlPathParams: { orderId: order.id },
    popNavigationOnSuccess: 1,
  };
  const openConfirm = (): void => {
    void import("../confirm/definition").then((def) =>
      navigation.push(def.default.POST, pushOptions),
    );
  };
  const openCancel = (): void => {
    void import("../cancel/definition").then((def) =>
      navigation.push(def.default.POST, pushOptions),
    );
  };
  const openLineAdd = (): void => {
    void import("../lines/add/definition").then((def) =>
      navigation.push(def.default.POST, pushOptions),
    );
  };
  const openDeliver = (): void => {
    void import("../deliver/definition").then((def) =>
      navigation.push(def.default.POST, pushOptions),
    );
  };
  const openInvoiceCreate = (): void => {
    void import("../invoice/definition").then((def) =>
      navigation.push(def.default.POST, pushOptions),
    );
  };
  const openEdit = (): void => {
    void import("../update/definition").then((def) =>
      navigation.push(def.default.PATCH, {
        urlPathParams: { orderId: order.id },
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const removeLine = (lineId: string): void => {
    void import("../lines/remove/definition").then((def) =>
      navigation.push(def.default.POST, {
        urlPathParams: { orderId: order.id },
        data: { lineId },
        renderInModal: true,
      }),
    );
  };
  const openInvoice = (invoiceId: string): void => {
    void import("@/payment/invoice/[invoiceId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { invoiceId } }),
    );
  };

  const buttons: ReactNode = interactive ? (
    <>
      {isDraft && order.canWrite && (
        <>
          <Button
            type="button"
            size="sm"
            disabled={order.lines.length === 0}
            onClick={openConfirm}
          >
            {t("orderGet.widget.confirm")}
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={openEdit}>
            {t("orderGet.widget.edit")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={openLineAdd}
          >
            {t("orderGet.widget.addLine")}
          </Button>
        </>
      )}
      {isOpen && order.canWrite && undelivered && (
        <Button type="button" size="sm" onClick={openDeliver}>
          {t("orderGet.widget.deliver")}
        </Button>
      )}
      {isOpen &&
        order.canInvoice &&
        order.invoiceStatus !== SalesInvoiceStatus.INVOICED && (
          <Button
            type="button"
            size="sm"
            variant={
              order.invoiceStatus === SalesInvoiceStatus.TO_INVOICE
                ? "default"
                : "outline"
            }
            onClick={openInvoiceCreate}
          >
            {t("orderGet.widget.invoice")}
          </Button>
        )}
      {(isDraft || isOpen) && order.canWrite && nothingDone && (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="text-destructive"
          onClick={openCancel}
        >
          {t("orderGet.widget.cancel")}
        </Button>
      )}
    </>
  ) : null;

  const stages =
    order.status === SalesOrderStatus.CANCELLED
      ? [...STAGES, SalesOrderStatus.CANCELLED]
      : STAGES;
  // A stage click runs the same action as its button.
  const canDeliver = interactive && isOpen && order.canWrite && undelivered;
  const stageActions: Partial<Record<string, () => void>> = {
    [SalesOrderStatus.CONFIRMED]:
      interactive && isDraft && order.canWrite && order.lines.length > 0
        ? openConfirm
        : undefined,
    [SalesOrderStatus.PARTIALLY_DELIVERED]: canDeliver
      ? openDeliver
      : undefined,
    [SalesOrderStatus.DELIVERED]: canDeliver ? openDeliver : undefined,
  };
  const statusbar = (
    <RecordStatusbar
      locale={locale}
      options={stages.map((value) => ({ value, label: t(value) }))}
      value={order.status}
      onSelect={(value) => stageActions[value]?.()}
      canSelect={(value) => stageActions[value] !== undefined}
    />
  );

  const lineTable = (
    <Div className="overflow-x-auto rounded-sm border">
      {order.lines.length === 0 ? (
        <Span className="block p-4 text-sm text-muted-foreground">
          {t("orderGet.widget.noLines")}
        </Span>
      ) : (
        <Div className="min-w-[44rem] text-sm">
          <Div className="grid grid-cols-[minmax(0,3fr)_repeat(6,minmax(0,1fr))] gap-2 border-b bg-muted/40 px-3 py-2 text-xs font-medium text-muted-foreground">
            <Span>{t("orderGet.widget.colDescription")}</Span>
            <Span className="text-right">
              {t("orderGet.widget.colQuantity")}
            </Span>
            <Span className="text-right">{t("orderGet.widget.colPrice")}</Span>
            <Span className="text-right">
              {t("orderGet.widget.colDiscount")}
            </Span>
            <Span className="text-right">{t("orderGet.widget.colTax")}</Span>
            <Span className="text-right">
              {t("orderGet.widget.colDelivered")}
            </Span>
            <Span className="text-right">{t("orderGet.widget.colNet")}</Span>
          </Div>
          {order.lines.map((line) => (
            <Div
              key={line.id}
              className="grid grid-cols-[minmax(0,3fr)_repeat(6,minmax(0,1fr))] items-start gap-2 border-b px-3 py-2 last:border-b-0"
            >
              <Div className="flex min-w-0 flex-col gap-0.5">
                <Span className="[overflow-wrap:anywhere]">
                  {line.description}
                </Span>
                <Span className="text-xs text-muted-foreground">
                  {t("orderGet.widget.colInvoiced")}{" "}
                  {quantity(line.quantityInvoiced, locale)}
                </Span>
                {interactive && isDraft && order.canWrite && (
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto self-start p-0 text-destructive"
                    onClick={() => removeLine(line.id)}
                  >
                    {t("orderGet.widget.removeLine")}
                  </Button>
                )}
              </Div>
              <Span className="text-right tabular-nums">
                {quantity(line.quantity, locale)}
              </Span>
              <Span className="text-right tabular-nums">
                {money(line.unitPrice)}
              </Span>
              <Span className="text-right tabular-nums">
                {line.discountPercent
                  ? `${quantity(line.discountPercent, locale)} %`
                  : t("orderGet.widget.noValue")}
              </Span>
              <Span className="text-right tabular-nums">
                {`${quantity(line.taxRate * 100, locale)} %`}
              </Span>
              <Span className="text-right tabular-nums">
                {line.stocked
                  ? quantity(line.quantityDelivered, locale)
                  : t("orderGet.widget.noValue")}
              </Span>
              <Span className="text-right font-medium tabular-nums">
                {money(line.lineTotal)}
              </Span>
            </Div>
          ))}
          <Div className="flex flex-col items-end gap-1 border-t bg-muted/20 px-3 py-2">
            <Span className="tabular-nums">
              {t("response.subtotal")}: {money(order.subtotal)}
            </Span>
            <Span className="tabular-nums">
              {t("response.taxAmount")}: {money(order.taxAmount)}
            </Span>
            <Span className="font-semibold tabular-nums">
              {t("response.total")}: {money(order.total)}
            </Span>
          </Div>
        </Div>
      )}
    </Div>
  );

  const deliveryNote = (delivery: Delivery): JSX.Element => (
    <Div className="flex flex-col gap-3 rounded-sm border bg-background p-4 text-sm">
      <Div className="flex flex-wrap justify-between gap-2">
        <Span className="text-lg font-semibold">
          {t("orderGet.widget.deliveryNote")} {delivery.deliveryNumber}
        </Span>
        <Span>
          {t("orderGet.widget.deliveredOn")}{" "}
          {formatDocDate(delivery.deliveredAt, locale)}
        </Span>
      </Div>
      <Div className="flex flex-col">
        <Span className="text-xs text-muted-foreground">
          {t("orderGet.widget.shipTo")}
        </Span>
        <Span className="font-medium">{order.shipToName}</Span>
        {order.shipToAddress.map((part) => (
          <Span key={part}>{part}</Span>
        ))}
      </Div>
      <Span>
        {t("response.orderNumber")} {order.orderNumber}
        {order.customerReference
          ? ` · ${t("response.customerReference")} ${order.customerReference}`
          : ""}
      </Span>
      <Div className="divide-y rounded-sm border">
        {delivery.lines.map((line) => (
          <Div
            key={line.orderLineId}
            className="flex justify-between gap-2 px-3 py-1.5"
          >
            <Span>
              {order.lines.find(({ id }) => id === line.orderLineId)
                ?.description ?? ""}
            </Span>
            <Span className="tabular-nums">
              {quantity(line.quantity, locale)}
            </Span>
          </Div>
        ))}
      </Div>
      <Span className="mt-6 border-t pt-2 text-xs text-muted-foreground">
        {t("orderGet.widget.signature")}
      </Span>
    </Div>
  );

  const deliveriesTab =
    order.deliveries.length === 0 ? (
      <Span className="text-sm text-muted-foreground">
        {t("orderGet.widget.noDeliveries")}
      </Span>
    ) : (
      <Div className="flex flex-col gap-2">
        {order.deliveries.map((delivery) => (
          <Div key={delivery.id} className="flex flex-col gap-2">
            <Div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border px-3 py-2 text-sm">
              <Span className="font-medium">{delivery.deliveryNumber}</Span>
              <Span className="text-muted-foreground">
                {formatDocDate(delivery.deliveredAt, locale)}
                {delivery.warehouseName ? ` · ${delivery.warehouseName}` : ""}
              </Span>
              <Span className="tabular-nums">
                {t("orderGet.widget.cogs")}:{" "}
                {formatMoney(delivery.totalCogs, order.currency, locale)}
              </Span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-pressed={note === delivery.id}
                onClick={() =>
                  setNote(note === delivery.id ? null : delivery.id)
                }
              >
                {t("orderGet.widget.printDeliveryNote")}
              </Button>
            </Div>
            {note === delivery.id && deliveryNote(delivery)}
          </Div>
        ))}
      </Div>
    );

  const invoicesTab =
    order.invoices.length === 0 ? (
      <Span className="text-sm text-muted-foreground">
        {t("orderGet.widget.noInvoices")}
      </Span>
    ) : (
      <Div className="divide-y rounded-sm border text-sm">
        {order.invoices.map((invoice) => (
          <Div
            key={invoice.invoiceId}
            className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
          >
            <Span className="font-medium">
              {invoice.invoiceNumber ?? t("enums.orderStatus.draft")}
            </Span>
            <Span className="text-muted-foreground">
              {[
                t(
                  invoice.kind === SalesOrderInvoiceKind.DOWN_PAYMENT
                    ? SalesOrderInvoiceKind.DOWN_PAYMENT
                    : SalesOrderInvoiceKind.REGULAR,
                ),
                formatDocDate(invoice.createdAt, locale),
              ].join(" · ")}
            </Span>
            <Span className="tabular-nums">
              {invoice.invoiceTotal === null
                ? money(invoice.amount)
                : money(invoice.invoiceTotal)}
            </Span>
            {interactive && (
              <Button
                type="button"
                variant="link"
                size="sm"
                className="h-auto p-0"
                onClick={() => openInvoice(invoice.invoiceId)}
              >
                {t("orderGet.widget.openInvoice")}
              </Button>
            )}
          </Div>
        ))}
      </Div>
    );

  const sheet = (
    <RecordSheet>
      <RecordSheetTitle
        title={order.orderNumber}
        subtitle={[order.partnerName, order.customerReference]
          .filter(Boolean)
          .join(" · ")}
        badges={
          <>
            <StatusPill
              status={order.status}
              label={status.label}
              variant={status.variant}
            />
            <StatusPill
              status={order.invoiceStatus}
              label={invoicing.label}
              variant={invoicing.variant}
            />
          </>
        }
      />
      <RecordFieldGroups>
        <RecordFieldGroup
          title={t("orderGet.widget.customer")}
          empty={t("orderGet.widget.noValue")}
          fields={[
            {
              id: "partner",
              label: t("response.partnerName"),
              value: order.partnerName,
            },
            {
              id: "shipTo",
              label: t("orderGet.widget.shipTo"),
              value: [order.shipToName, ...order.shipToAddress].join(", "),
            },
            {
              id: "reference",
              label: t("response.customerReference"),
              value: order.customerReference,
            },
            {
              id: "terms",
              label: t("response.paymentTermsDays"),
              value:
                order.paymentTermsDays === null
                  ? null
                  : String(order.paymentTermsDays),
            },
          ]}
        />
        <RecordFieldGroup
          title={t("orderGet.widget.orderDetails")}
          empty={t("orderGet.widget.noValue")}
          fields={[
            {
              id: "date",
              label: t("response.orderDate"),
              value: formatDocDate(order.orderDate, locale),
            },
            {
              id: "commitment",
              label: t("response.commitmentDate"),
              value: order.commitmentDate
                ? formatDocDate(order.commitmentDate, locale)
                : null,
            },
            {
              id: "warehouse",
              label: t("response.warehouseName"),
              value: order.warehouseName,
            },
            {
              id: "total",
              label: t("response.total"),
              value: money(order.total),
            },
            {
              id: "quote",
              label: t("response.estimateId"),
              value: order.estimateId ? t("orderGet.widget.fromQuote") : null,
            },
          ]}
        />
      </RecordFieldGroups>
      <Tabs defaultValue="lines">
        <TabsList>
          <TabsTrigger value="lines">
            {t("orderGet.widget.tabLines")} ({order.lines.length})
          </TabsTrigger>
          <TabsTrigger value="deliveries">
            {t("orderGet.widget.tabDeliveries")} ({order.deliveries.length})
          </TabsTrigger>
          <TabsTrigger value="invoices">
            {t("orderGet.widget.tabInvoices")} ({order.invoices.length})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="lines">{lineTable}</TabsContent>
        <TabsContent value="deliveries">{deliveriesTab}</TabsContent>
        <TabsContent value="invoices">{invoicesTab}</TabsContent>
      </Tabs>
      {order.notes ? (
        <Span className="border-t pt-2 text-sm text-muted-foreground">
          {order.notes}
        </Span>
      ) : null}
    </RecordSheet>
  );

  const attachments = interactive ? (
    <RecordAttachmentsPanel
      companyId={order.companyId}
      recordType={AttachmentRecordType.SALES_ORDER}
      recordId={order.id}
    />
  ) : null;

  if (recordPage) {
    return (
      <RecordFormView
        locale={locale}
        title={order.orderNumber}
        buttons={buttons}
        statusbar={statusbar}
        chatter={attachments}
      >
        {sheet}
      </RecordFormView>
    );
  }

  return (
    <WidgetShell layout="page" className="mx-auto w-full max-w-5xl gap-3">
      {interactive && navigation.canGoBack && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="self-start"
          onClick={() => navigation.pop()}
        >
          {t("orderGet.widget.back")}
        </Button>
      )}
      <Div className="flex flex-col gap-2 @2xl:flex-row @2xl:items-center">
        {buttons && <Div className="flex flex-wrap gap-1.5">{buttons}</Div>}
        {statusbar}
      </Div>
      {sheet}
      {attachments}
    </WidgetShell>
  );
}
