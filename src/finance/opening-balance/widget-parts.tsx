"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "next-vibe/ui/components/table";
import { P } from "next-vibe/ui/components/typography";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type { OpeningPreview, OpeningReceipt, TieOut } from "./model";
import type previewDefinition from "./preview/definition";

function TieOutRow({
  label,
  tie,
  currency,
}: {
  label: string;
  tie: TieOut;
  currency: string;
}): JSX.Element {
  const locale = useWidgetLocale();
  return (
    <TableRow>
      <TableCell>{label}</TableCell>
      <TableCell className="text-right">
        {formatMoney(tie.ledger, currency, locale)}
      </TableCell>
      <TableCell className="text-right">
        {formatMoney(tie.items, currency, locale)}
      </TableCell>
      <TableCell
        className={
          tie.difference === 0 ? "text-right" : "text-right text-destructive"
        }
      >
        {formatMoney(tie.difference, currency, locale)}
      </TableCell>
    </TableRow>
  );
}

/** The full check result: blocking problems first, then accounts and items. */
export function PreviewView({
  preview,
}: {
  preview: OpeningPreview;
}): JSX.Element {
  const t = useWidgetTranslation<typeof previewDefinition.POST>();
  const locale = useWidgetLocale();
  const money = (value: number, currency = preview.currency): string =>
    formatMoney(value, currency, locale);
  const accountIssues = preview.accounts.filter((row) => row.issue);
  const itemIssues = preview.items.filter((row) => row.issue);
  return (
    <Div className="flex flex-col gap-4">
      <ResultBanner
        variant={
          preview.alreadyApplied ? "info" : preview.ready ? "success" : "danger"
        }
        title={
          preview.alreadyApplied
            ? t("preview.alreadyApplied")
            : preview.ready
              ? t("preview.ready")
              : t("preview.notReady")
        }
      />
      {preview.issues.map((issue) => (
        <P key={issue} role="alert" className="text-sm text-destructive">
          {t(`issues.${issue}`)}
        </P>
      ))}

      <SectionGroup title={t("preview.totals")}>
        <DetailGrid>
          <DetailField label={t("company")} value={preview.companyName} />
          <DetailField label={t("goLiveDate")} value={preview.goLiveDate} />
          <DetailField
            label={t("preview.debit")}
            value={money(preview.totals.debit)}
          />
          <DetailField
            label={t("preview.credit")}
            value={money(preview.totals.credit)}
          />
          <DetailField
            label={t("preview.difference")}
            value={money(preview.totals.difference)}
          />
        </DetailGrid>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead />
              <TableHead className="text-right">
                {t("preview.ledger")}
              </TableHead>
              <TableHead className="text-right">
                {t("preview.itemsTotal")}
              </TableHead>
              <TableHead className="text-right">
                {t("preview.difference")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TieOutRow
              label={t("preview.receivable")}
              tie={preview.receivable}
              currency={preview.currency}
            />
            <TieOutRow
              label={t("preview.payable")}
              tie={preview.payable}
              currency={preview.currency}
            />
          </TableBody>
        </Table>
      </SectionGroup>

      <SectionGroup
        title={`${t("preview.accounts")} (${preview.accounts.length})`}
        collapsible
        defaultOpen={accountIssues.length > 0 || preview.accounts.length <= 30}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("preview.row")}</TableHead>
              <TableHead>{t("preview.accountCode")}</TableHead>
              <TableHead>{t("preview.accountName")}</TableHead>
              <TableHead className="text-right">{t("preview.debit")}</TableHead>
              <TableHead className="text-right">
                {t("preview.credit")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {preview.accounts.map((row) => (
              <TableRow key={row.row}>
                <TableCell>{row.row}</TableCell>
                <TableCell className="font-mono">{row.accountCode}</TableCell>
                <TableCell>
                  {row.accountName ?? ""}
                  {row.issue && (
                    <P className="text-sm text-destructive">
                      {t(`issues.${row.issue}`)}
                    </P>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {row.debit ? money(row.debit) : ""}
                </TableCell>
                <TableCell className="text-right">
                  {row.credit ? money(row.credit) : ""}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </SectionGroup>

      {preview.items.length > 0 && (
        <SectionGroup
          title={`${t("preview.items")} (${preview.items.length})`}
          collapsible
          defaultOpen={itemIssues.length > 0 || preview.items.length <= 30}
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("preview.row")}</TableHead>
                <TableHead>{t("preview.type")}</TableHead>
                <TableHead>{t("preview.partner")}</TableHead>
                <TableHead>{t("preview.documentNumber")}</TableHead>
                <TableHead>{t("preview.dueDate")}</TableHead>
                <TableHead className="text-right">
                  {t("preview.openAmount")}
                </TableHead>
                <TableHead className="text-right">
                  {t("preview.functionalAmount")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {preview.items.map((row) => (
                <TableRow key={row.row}>
                  <TableCell>{row.row}</TableCell>
                  <TableCell>
                    {row.type ? t(`itemType.${row.type}`) : ""}
                  </TableCell>
                  <TableCell>
                    {`${row.partnerName} · ${
                      row.partnerId
                        ? t("preview.partnerMatched")
                        : t("preview.partnerNew")
                    }`}
                    {row.issue && (
                      <P className="text-sm text-destructive">
                        {t(`issues.${row.issue}`)}
                      </P>
                    )}
                  </TableCell>
                  <TableCell className="font-mono">
                    {row.documentNumber}
                    {row.accountCode && (
                      <P className="text-xs text-muted-foreground">
                        {`${t("preview.accountCode")} ${row.accountCode}`}
                      </P>
                    )}
                  </TableCell>
                  <TableCell>{row.dueDate ?? ""}</TableCell>
                  <TableCell className="text-right">
                    {money(row.openAmount, row.currency)}
                  </TableCell>
                  <TableCell className="text-right">
                    {row.functionalAmount === null
                      ? ""
                      : money(row.functionalAmount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </SectionGroup>
      )}
      <P className="break-all font-mono text-xs text-muted-foreground">
        {t("preview.importKey")}: {preview.importKey}
      </P>
    </Div>
  );
}

export function ReceiptView({
  receipt,
}: {
  receipt: OpeningReceipt;
}): JSX.Element {
  const t = useWidgetTranslation<typeof previewDefinition.POST>();
  return (
    <Div className="flex flex-col gap-3">
      <ResultBanner
        variant="success"
        title={t("receipt.label")}
        message={
          receipt.alreadyApplied
            ? t("receipt.alreadyApplied")
            : t("receipt.help")
        }
      />
      <DetailGrid>
        <DetailField label={t("receipt.entry")} value={receipt.entryNumber} />
        <DetailField
          label={t("receipt.invoices")}
          value={String(receipt.invoiceCount)}
        />
        <DetailField
          label={t("receipt.bills")}
          value={String(receipt.billCount)}
        />
      </DetailGrid>
    </Div>
  );
}
