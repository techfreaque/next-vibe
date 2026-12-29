"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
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
import {
  RecordFormView,
  RecordSheet,
  RecordSheetTitle,
} from "next-vibe/unified-ui/templates/record/form-view";
import type { JSX } from "react";

import { AllocationLines } from "../allocation-lines";
import { BookingStatus } from "../booking-status";
import type definition from "./definition";

export function LandedCostRecordWidget(): JSX.Element | null {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  if (!data) {
    return null;
  }
  const { journalEntryId } = data;
  return (
    <RecordFormView
      locale={locale}
      title={data.reference}
      buttons={
        journalEntryId && (
          <Button
            size="sm"
            type="button"
            variant="outline"
            onClick={() => {
              void import("@/chart-of-accounts/journal/[entryId]/get/definition").then(
                ({ default: endpoint }) =>
                  push(endpoint.GET, {
                    urlPathParams: { entryId: journalEntryId },
                  }),
              );
            }}
          >
            {t("fields.journalEntry")}
          </Button>
        )
      }
    >
      <RecordSheet>
        <RecordSheetTitle
          title={data.reference}
          subtitle={formatDocDate(data.allocationDate, locale)}
          badges={<BookingStatus booked={Boolean(journalEntryId)} />}
        />
        {data.skipReason && (
          <ResultBanner
            variant="info"
            title={t("list.notBooked")}
            message={data.skipReason}
          />
        )}
        <DetailGrid columns={3}>
          <DetailField
            label={t("fields.amount")}
            value={formatMoney(data.amount, data.currency, locale)}
          />
          <DetailField
            label={t("fields.inventoryAmount")}
            value={formatMoney(data.inventoryAmount, data.currency, locale)}
          />
          <DetailField
            label={t("fields.cogsAmount")}
            value={formatMoney(data.cogsAmount, data.currency, locale)}
          />
          <DetailField label={t("fields.method")} value={t(data.method)} />
          {data.supplierName && (
            <DetailField
              label={t("fields.supplier")}
              value={data.supplierName}
            />
          )}
          {data.billNumber && (
            <DetailField label={t("fields.billId")} value={data.billNumber} />
          )}
          {data.counterAccountName && (
            <DetailField
              label={t("fields.counterAccountId")}
              value={data.counterAccountName}
            />
          )}
          {data.journalNumber && (
            <DetailField
              label={t("fields.journalEntry")}
              value={data.journalNumber}
            />
          )}
          {data.note && (
            <DetailField label={t("fields.note")} value={data.note} />
          )}
        </DetailGrid>
        <AllocationLines lines={data.lines} currency={data.currency} />
      </RecordSheet>
    </RecordFormView>
  );
}
