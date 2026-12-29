"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Markdown } from "next-vibe/ui/components/markdown";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { RecordCompactRow } from "next-vibe/unified-ui/templates/record/compact-row";
import type { JSX } from "react";

import { DocumentTextExportButton } from "@/finance/document-text-export";

import {
  type MutualOffsetPostAction,
  mutualOffsetStatusLabelKey,
  mutualOffsetStatusVariant,
} from "../enum";
import type definition from "./definition";
import type { MutualOffsetRecord } from "./definition";

type Allocation = MutualOffsetRecord["allocations"][number];

/** The invoices and bills the offset settles, each a way to its document. */
function OffsetDocuments({ data }: { data: MutualOffsetRecord }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const money = (amount: string): string =>
    formatMoney(amount, data.currency, locale);
  const sideOf = ({ side }: Allocation): string =>
    t(
      side === "RECEIVABLE"
        ? "list.widget.openReceivables"
        : "list.widget.openPayables",
    );
  const open = ({ invoiceId, billId }: Allocation): void => {
    void (async (): Promise<void> => {
      if (invoiceId) {
        const { default: invoice } =
          await import("@/payment/invoice/[invoiceId]/get/definition");
        push(invoice.GET, { urlPathParams: { invoiceId } });
      } else if (billId) {
        const { default: bill } =
          await import("@/payment/bill/[billId]/get/definition");
        push(bill.GET, { urlPathParams: { billId } });
      }
    })();
  };
  const link = (row: Allocation): JSX.Element =>
    interactive ? (
      <Button
        type="button"
        variant="link"
        size="unset"
        className="h-auto justify-start text-start whitespace-normal"
        onClick={() => open(row)}
      >
        {row.documentNumber}
      </Button>
    ) : (
      <Span>{row.documentNumber}</Span>
    );
  return (
    <SectionGroup title={t("record.documents")}>
      <RecordTable
        plain
        label={t("record.documents")}
        columns={[
          { id: "document", label: t("list.response.documentNumber") },
          { id: "side", label: t("list.response.side") },
          {
            id: "open",
            label: t("list.response.openBeforeFormatted"),
            numeric: true,
          },
          {
            id: "amount",
            label: t("list.response.allocatedFormatted"),
            numeric: true,
          },
        ]}
        rows={data.allocations.map((row) => ({
          id: row.id,
          cells: {
            document: link(row),
            side: sideOf(row),
            open: money(row.openBefore),
            amount: money(row.amount),
          },
        }))}
        compact={data.allocations.map((row) => (
          <RecordCompactRow
            key={row.id}
            title={row.documentNumber}
            amount={money(row.amount)}
            onOpen={interactive ? (): void => open(row) : undefined}
            details={
              <>
                <Span>{sideOf(row)}</Span>
                <Span>
                  {`${t("list.response.openBeforeFormatted")}: ${money(row.openBefore)}`}
                </Span>
              </>
            }
          />
        ))}
      />
    </SectionGroup>
  );
}

export function MutualOffsetRecordWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  if (!data) {
    return (
      <AdminRecordDetail
        title={t("record.title")}
        state={{ kind: "loading", label: t("record.title") }}
      />
    );
  }
  const run = (action: MutualOffsetPostAction): void => {
    void import("./post/definition").then(({ default: post }) =>
      push(post.POST, {
        urlPathParams: { offsetId: form.getValues("offsetId") },
        data: { action },
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const canChange = interactive && data.canManage;
  const day = (value: Date | null): string | undefined =>
    value ? formatDocDate(value, locale) : undefined;
  return (
    <AdminRecordDetail
      wideBody
      title={data.counterpartyName}
      subtitle={data.offsetNumber}
      status={{
        status: data.status,
        label: t(mutualOffsetStatusLabelKey(data.status)),
        variant: mutualOffsetStatusVariant(data.status),
      }}
      primaryAction={
        canChange && data.status === "DRAFT"
          ? {
              key: "post",
              label: t("list.widget.postAction"),
              onClick: () => run("POST"),
            }
          : undefined
      }
      secondaryActions={
        canChange && data.status === "POSTED"
          ? [
              {
                key: "reverse",
                label: t("list.widget.reverseAction"),
                onClick: () => run("REVERSE"),
              },
            ]
          : undefined
      }
      facts={[
        {
          key: "total",
          label: t("list.response.totalOffsetFormatted"),
          value: formatMoney(data.total, data.currency, locale),
        },
        {
          key: "date",
          label: t("list.response.offsetDate"),
          value: formatDocDate(data.offsetDate, locale),
        },
        {
          key: "tax",
          label: t("list.response.counterpartyTaxId"),
          value: data.counterpartyTaxId ?? undefined,
        },
        {
          key: "reference",
          label: t("create.fields.writtenNoticeReference.label"),
          value: data.writtenNoticeReference ?? undefined,
        },
        {
          key: "posted",
          label: t("list.response.postedAt"),
          value: day(data.postedAt),
        },
        {
          key: "reversed",
          label: t("list.response.reversedAt"),
          value: day(data.reversedAt),
        },
        {
          key: "notes",
          label: t("list.response.notes"),
          value: data.notes ?? undefined,
        },
      ].filter(({ value }) => value !== undefined)}
    >
      <OffsetDocuments data={data} />
      <SectionGroup title={t("list.widget.noticeTitle")}>
        <Div className="flex flex-col items-start gap-3">
          <P className="text-xs text-muted-foreground">
            {data.noticeDisclaimer}
          </P>
          <Div className="max-h-96 w-full overflow-auto rounded-md border p-4 text-sm">
            <Markdown content={data.noticeMarkdown} />
          </Div>
          <DocumentTextExportButton
            filename={`${data.offsetNumber.toLowerCase()}-netting-notice.md`}
            content={data.noticeMarkdown}
            mimeType="text/markdown;charset=utf-8"
            downloadLabel={t("list.widget.downloadNotice")}
            copyLabel={t("record.copyLetter")}
            copiedLabel={t("record.letterCopied")}
            copyErrorLabel={t("record.copyFailed")}
            variant="outline"
          />
        </Div>
      </SectionGroup>
    </AdminRecordDetail>
  );
}
