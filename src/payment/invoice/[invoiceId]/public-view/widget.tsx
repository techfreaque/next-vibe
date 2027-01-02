"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { Image } from "next-vibe/ui/components/image";
import { ExternalLink } from "next-vibe/ui/components/link";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatDocDate,
  formatMoney,
  formatQuantity,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CompanyLogo } from "@/companies/_shared/company-logo";
import { documentStatusVariant } from "@/finance/document-status";
import { lineQuantity, lineTitle, sectionStarts } from "@/finance/line-shape";

import { InvoiceStatus } from "../../../enum";
import { scopedTranslation as paymentScopedTranslation } from "../../../i18n";
import type definition from "./definition";

export function InvoicePublicViewWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const paymentT = paymentScopedTranslation.scopedT(locale).t;

  if (data?.id) {
    const money = (amount: number | string): string =>
      formatMoney(amount, data.currency, locale);
    const lines = data.lines ?? [];
    return (
      <Div className="flex min-w-0 flex-col gap-4">
        <Div className="flex flex-col gap-4 rounded-xl border bg-card p-5">
          <Div className="flex flex-wrap items-start justify-between gap-3">
            <Div className="flex min-w-0 flex-col gap-0.5">
              {data.companyLogoUrl && data.companyName && (
                <CompanyLogo
                  src={data.companyLogoUrl}
                  name={data.companyName}
                />
              )}
              {data.companyName && (
                <Span className="text-sm text-muted-foreground">
                  {data.companyName}
                </Span>
              )}
              <Span className="whitespace-nowrap text-xl font-semibold">
                {data.invoiceNumber ?? t("get.title")}
              </Span>
            </Div>
            <StatusPill
              status={data.status}
              variant={documentStatusVariant(data.status)}
              label={paymentT(data.status)}
            />
          </Div>
          <Div className="flex flex-wrap items-end justify-between gap-3 border-t pt-4">
            <Div className="flex flex-col gap-0.5">
              <Span className="text-sm text-muted-foreground">
                {t("get.response.createdAt")}
              </Span>
              <Span className="text-sm">
                {formatDocDate(data.createdAt, locale)}
              </Span>
              {data.dueDate && (
                <Span className="text-sm text-muted-foreground">
                  {`${t("get.response.dueDate")}: ${formatDocDate(data.dueDate, locale)}`}
                </Span>
              )}
            </Div>
            <Div className="ml-auto flex flex-col items-end gap-0.5">
              <Span className="text-sm text-muted-foreground">
                {t("get.response.amount")}
              </Span>
              <Span className="whitespace-nowrap text-3xl font-semibold tabular-nums">
                {money(data.amount)}
              </Span>
            </Div>
          </Div>
        </Div>

        {(data.status === InvoiceStatus.VOID ||
          data.status === InvoiceStatus.DRAFT) && (
          <ResultBanner
            variant="warning"
            title={t("widget.noLongerValid")}
            message={t("widget.noLongerValidHint")}
          />
        )}

        {lines.length > 0 && (
          <Div className="overflow-hidden rounded-xl border bg-card">
            <Div className="hidden grid-cols-[minmax(0,1fr)_5rem_8rem_8rem] gap-3 bg-muted/40 px-4 py-2 text-xs font-medium text-muted-foreground @md:grid">
              <Span>{t("get.response.lineDescription")}</Span>
              <Span className="text-right">{t("get.response.quantity")}</Span>
              <Span className="text-right">{t("get.response.unitPrice")}</Span>
              <Span className="text-right">{t("get.response.lineTotal")}</Span>
            </Div>
            {lines.map((line, index) => (
              <Div
                key={line.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 border-t px-4 py-3 text-sm first:border-t-0 @md:grid-cols-[minmax(0,1fr)_5rem_8rem_8rem] @md:first:border-t"
              >
                {sectionStarts(lines)[index] && (
                  <Span className="col-span-full text-xs font-semibold text-muted-foreground">
                    {sectionStarts(lines)[index]}
                  </Span>
                )}
                <Span className="font-medium [overflow-wrap:anywhere]">
                  {lineTitle(line)}
                </Span>
                <Span className="hidden text-right tabular-nums text-muted-foreground @md:block">
                  {lineQuantity(
                    formatQuantity(line.quantity, locale),
                    line.unit,
                    locale,
                  )}
                </Span>
                <Span className="hidden text-right tabular-nums text-muted-foreground @md:block">
                  {money(line.unitPrice)}
                </Span>
                <Span className="text-right font-semibold tabular-nums">
                  {money(line.lineTotal)}
                </Span>
                <Span className="col-span-2 text-xs text-muted-foreground @md:hidden">
                  {`${lineQuantity(formatQuantity(line.quantity, locale), line.unit, locale)} × ${money(line.unitPrice)}`}
                </Span>
              </Div>
            ))}
          </Div>
        )}

        {(data.paymentUrl || data.bankIban || data.qrSvg) && (
          <Div className="flex flex-col gap-4 rounded-xl border bg-card p-5">
            {data.paymentUrl && (
              <Div className="flex flex-wrap items-center justify-between gap-3">
                <Span className="text-sm font-medium">
                  {t("get.response.paymentUrl")}
                </Span>
                <ExternalLink
                  href={data.paymentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
                >
                  {t("widget.payOnline")}
                </ExternalLink>
              </Div>
            )}
            {(data.bankIban || data.qrSvg) && (
              <Div className="flex flex-wrap items-start justify-between gap-4 border-t pt-4 first:border-t-0 first:pt-0">
                <Div className="flex min-w-0 flex-1 flex-col gap-2">
                  <Span className="text-sm font-semibold">
                    {t("widget.bankTransfer")}
                  </Span>
                  <DetailGrid columns={2}>
                    {data.bankIban && (
                      <DetailField
                        label={t("get.response.bankIban")}
                        value={data.bankIban}
                        mono
                        copyable
                      />
                    )}
                    {data.bankBic && (
                      <DetailField
                        label={t("get.response.bankBic")}
                        value={data.bankBic}
                        mono
                      />
                    )}
                  </DetailGrid>
                </Div>
                {data.qrSvg && (
                  <Div className="flex flex-col items-center gap-1.5">
                    <Image
                      src={`data:image/svg+xml;utf8,${encodeURIComponent(data.qrSvg)}`}
                      alt={
                        data.qrKind === "PAY_BY_SQUARE"
                          ? t("widget.payBySquareQr")
                          : t("widget.epcQr")
                      }
                      width={144}
                      height={144}
                      className="rounded border bg-white p-1"
                    />
                    <Span className="text-xs text-muted-foreground">
                      {t("widget.scanToPay")}
                    </Span>
                  </Div>
                )}
              </Div>
            )}
          </Div>
        )}

        {data.notes && (
          <Div className="rounded-xl border bg-card p-4">
            <Span className="whitespace-pre-line text-sm text-muted-foreground">
              {data.notes}
            </Span>
          </Div>
        )}
      </Div>
    );
  }

  return (
    <Div className="flex flex-col gap-4">
      <Span className="text-base font-semibold">{t("get.title")}</Span>
      <Span className="text-sm text-muted-foreground">
        {t("get.description")}
      </Span>

      <TextFieldWidget
        fieldName="token"
        field={withValue(field.children.token, undefined, null)}
      />

      <FormAlertWidget field={{}} />
      <SubmitButtonWidget<typeof definition.GET>
        field={{ text: "widget.submit" as const }}
      />
    </Div>
  );
}
