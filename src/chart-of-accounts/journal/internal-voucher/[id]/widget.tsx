"use client";

import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX } from "react";

import journal from "../../[entryId]/get/definition";
import type definition from "./definition";

export function InternalVoucherRecordWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>()?.voucher;
  const response = useWidgetResponse();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  if (!data) {
    return (
      <AdminRecordDetail
        title={t("list.titleShort")}
        state={
          response?.success === false
            ? { kind: "error", title: response.message }
            : { kind: "loading", label: t("list.titleShort") }
        }
      />
    );
  }
  return (
    <AdminRecordDetail
      title={data.voucherNumber}
      subtitle={data.description}
      status={{
        status: data.status,
        variant: data.status === "POSTED" ? "success" : "muted",
        label: t(`voucherStatus.${data.status}`),
      }}
      primaryAction={
        interactive
          ? {
              key: "journal",
              label: t("fields.journalEntryNumber"),
              onClick: () =>
                push(journal.GET, {
                  urlPathParams: { entryId: data.journalEntryId },
                }),
            }
          : undefined
      }
      facts={[
        {
          key: "date",
          label: t("fields.accountingDate"),
          value: formatDocDate(data.accountingDate, locale),
        },
        {
          key: "type",
          label: t("fields.voucherType"),
          value: t(`voucherType.${data.voucherType}`),
        },
        {
          key: "evidence",
          label: t("fields.evidenceReference"),
          value: data.evidenceReference,
        },
        {
          key: "amount",
          label: t("fields.totalDebit"),
          value: formatMoney(data.totalDebit, data.currency, locale),
        },
        {
          key: "journal",
          label: t("fields.journalEntryNumber"),
          value: data.journalEntryNumber,
        },
      ]}
    >
      <CollectionResult
        title={t("fields.lines")}
        description=""
        empty={t("list.empty")}
        emptyHint=""
        rows={data.lines.map((line, index) => ({
          id: String(index),
          title: `${line.accountCode} ${line.accountName}`,
          facts: [line.description],
          meta: formatMoney(line.amount, data.currency, locale),
        }))}
      />
    </AdminRecordDetail>
  );
}
