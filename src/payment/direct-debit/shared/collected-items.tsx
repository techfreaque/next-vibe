"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { RecordCompactRow } from "next-vibe/unified-ui/templates/record/compact-row";
import type { JSX } from "react";

import { DirectDebitItemStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import type { CollectedItemOut } from "./endpoint-basics";
import { returnReasonKey } from "./return-reasons";

/**
 * Collected invoices and what became of them, on the page of the file and on
 * the page of the mandate.
 */
export function CollectedItems({
  items,
  companyId,
  on,
  canManage,
  collecting = true,
}: {
  items: readonly CollectedItemOut[];
  companyId: string;
  on: "collection" | "mandate";
  canManage: boolean;
  /** False when nothing more can be collected, as with an ended mandate. */
  collecting?: boolean;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();

  const openInvoice = (invoiceId: string): void => {
    void import("@/payment/invoice/[invoiceId]/get/definition").then(
      ({ default: invoice }) =>
        push(invoice.GET, { urlPathParams: { invoiceId } }),
    );
  };
  const openOther = (item: CollectedItemOut): void => {
    void (async (): Promise<void> => {
      if (on === "collection") {
        const { default: mandate } =
          await import("../mandate/[mandateId]/definition");
        push(mandate.GET, { urlPathParams: { mandateId: item.mandateId } });
        return;
      }
      const { default: collection } =
        await import("../collection/[collectionId]/definition");
      push(collection.GET, {
        urlPathParams: { collectionId: item.collectionId },
      });
    })();
  };
  const recordReturn = (item: CollectedItemOut): void => {
    void import("../return/definition").then(({ default: returned }) =>
      push(returned.POST, {
        data: { companyId, collectionId: item.collectionId, itemId: item.id },
        popNavigationOnSuccess: 1,
      }),
    );
  };

  const link = (label: string, onClick: () => void): JSX.Element =>
    interactive ? (
      <Button
        type="button"
        variant="link"
        size="unset"
        className="h-auto justify-start text-start whitespace-normal"
        onClick={onClick}
      >
        {label}
      </Button>
    ) : (
      <Span>{label}</Span>
    );
  const other = (item: CollectedItemOut): JSX.Element =>
    link(
      on === "collection"
        ? item.mandateReference
        : `${item.collectionNumber}, ${formatDocDate(item.collectionDate, locale)}`,
      () => openOther(item),
    );
  const money = (item: CollectedItemOut): string =>
    formatMoney(item.amount, item.currency, locale);
  const state = (item: CollectedItemOut): JSX.Element => {
    if (item.status === DirectDebitItemStatus.RETURNED) {
      const reason = returnReasonKey(item.returnReason);
      return (
        <Div className="min-w-0">
          <StatusPill
            status={item.status}
            label={t(item.status)}
            variant="danger"
          />
          <Span className="block text-xs text-muted-foreground">
            {reason
              ? `${t(reason)} (${item.returnReason})`
              : (item.returnReason ?? "")}
          </Span>
        </Div>
      );
    }
    return item.invoicePaid ? (
      <StatusPill
        status="paid"
        label={t("collection.moneyReceived")}
        variant="success"
      />
    ) : (
      <StatusPill status={item.status} label={t(item.status)} variant="info" />
    );
  };
  const action = (item: CollectedItemOut): JSX.Element | null =>
    interactive &&
    canManage &&
    item.status === DirectDebitItemStatus.SUBMITTED ? (
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={(): void => recordReturn(item)}
      >
        {t("overview.markReturned")}
      </Button>
    ) : null;

  return (
    <SectionGroup title={t("fields.items")}>
      <RecordTable
        plain
        label={t("fields.items")}
        empty={{
          title: t("mandate.nothingCollected"),
          message: collecting ? t("mandate.nothingCollectedHint") : undefined,
        }}
        compact={items.map((item) => (
          <RecordCompactRow
            key={item.id}
            title={
              on === "collection"
                ? `${item.partnerName}, ${item.invoiceNumber}`
                : item.invoiceNumber
            }
            amount={money(item)}
            onOpen={
              interactive ? (): void => openInvoice(item.invoiceId) : undefined
            }
            details={
              <>
                {other(item)}
                {state(item)}
              </>
            }
            action={action(item)}
          />
        ))}
        columns={[
          { id: "invoice", label: t("fields.invoiceNumber") },
          ...(on === "collection"
            ? [
                { id: "customer", label: t("fields.partnerId") },
                { id: "other", label: t("fields.mandateId") },
              ]
            : [{ id: "other", label: t("fields.collectionNumber") }]),
          { id: "sequence", label: t("fields.sequence") },
          { id: "amount", label: t("fields.amount"), numeric: true },
          { id: "state", label: t("fields.status") },
          ...(canManage && interactive ? [{ id: "action", label: "" }] : []),
        ]}
        rows={items.map((item) => ({
          id: item.id,
          cells: {
            invoice: link(item.invoiceNumber, () =>
              openInvoice(item.invoiceId),
            ),
            customer: item.partnerName,
            other: other(item),
            sequence: t(item.sequenceType),
            amount: money(item),
            state: state(item),
            action: action(item),
          },
        }))}
      />
    </SectionGroup>
  );
}
