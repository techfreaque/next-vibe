"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { DocumentTextExportButton } from "@/finance/document-text-export";

import { DirectDebitItemStatus } from "../../enum";
import { CollectedItems } from "../../shared/collected-items";
import type definition from "./definition";

export function CollectionRecordWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  if (!data) {
    return (
      <AdminRecordDetail
        title={t("collection.title")}
        state={{ kind: "loading", label: t("collection.title") }}
      />
    );
  }
  const returned = data.items.filter(
    (item) => item.status === DirectDebitItemStatus.RETURNED,
  ).length;
  return (
    <AdminRecordDetail
      wideBody
      title={data.collectionNumber}
      status={
        returned > 0
          ? {
              status: DirectDebitItemStatus.RETURNED,
              label: `${t("fields.returnedCount")}: ${returned}`,
              variant: "warning",
            }
          : undefined
      }
      facts={[
        {
          key: "date",
          label: t("fields.collectionDate"),
          value: formatDocDate(data.collectionDate, locale),
        },
        {
          key: "total",
          label: t("fields.total"),
          value: formatMoney(data.total, data.currency, locale),
        },
        {
          key: "count",
          label: t("fields.itemCount"),
          value: String(data.items.length),
        },
        {
          key: "created",
          label: t("fields.createdAt"),
          value: formatDocDate(data.createdAt, locale),
        },
        {
          key: "creditor",
          label: t("fields.creditorId"),
          value: data.creditorId,
        },
        { key: "file", label: t("fields.fileName"), value: data.fileName },
      ]}
      overview={
        data.content ? (
          <ResultBanner
            variant="info"
            title={t("collection.uploadTitle")}
            message={t("collection.uploadHint")}
          >
            <DocumentTextExportButton
              filename={data.fileName}
              content={data.content}
              mimeType="application/xml;charset=utf-8"
              downloadLabel={t("collection.download")}
              copyLabel={t("collection.copy")}
              copiedLabel={t("collection.copied")}
              copyErrorLabel={t("collection.copyFailed")}
            />
          </ResultBanner>
        ) : null
      }
      technicalDetails={[
        { key: "sha256", label: t("fields.sha256"), value: data.sha256 },
      ]}
    >
      <CollectedItems
        on="collection"
        items={data.items}
        companyId={data.companyId}
        canManage={data.canManage}
      />
    </AdminRecordDetail>
  );
}
