"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatDocDate,
  formatMoney,
  formatQuantity,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { documentStatusVariant } from "@/finance/document-status";
import { lineQuantity, lineTitle, sectionStarts } from "@/finance/line-shape";

import { EstimateStatus } from "../../../enum";
import { scopedTranslation as paymentScopedTranslation } from "../../../i18n";
import type definition from "./definition";

export function EstimatePublicViewWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.GET>();
  const { push: navigate } = useWidgetNavigation();
  const paymentT = paymentScopedTranslation.scopedT(locale).t;

  if (!data?.id) {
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

  const estimateId = data.id;
  const token = form?.watch("token") ?? "";
  const money = (amount: number): string =>
    formatMoney(amount, data.currency, locale);

  const respond = (kind: "accept" | "decline"): void => {
    void (async (): Promise<void> => {
      const actionDefinition =
        kind === "accept"
          ? await import("../public-accept/definition")
          : await import("../public-decline/definition");
      navigate(actionDefinition.default.POST, {
        urlPathParams: { estimateId },
        data: { token },
        renderInModal: true,
        popNavigationOnSuccess: 1,
      });
    })();
  };

  const outcome =
    data.status === EstimateStatus.ACCEPTED ||
    data.status === EstimateStatus.CONVERTED
      ? data.acceptedName && data.acceptedAt
        ? t("widget.acceptedBy", {
            name: data.acceptedName,
            date: formatDocDate(data.acceptedAt, locale),
          })
        : t("widget.accepted")
      : data.status === EstimateStatus.DECLINED
        ? data.declinedAt
          ? t("widget.declinedOn", {
              date: formatDocDate(data.declinedAt, locale),
            })
          : t("widget.declined")
        : data.status === EstimateStatus.EXPIRED
          ? t("widget.expired")
          : null;

  return (
    <Div className="flex min-w-0 flex-col gap-4">
      <Div className="flex flex-col gap-4 rounded-xl border bg-card p-5">
        <Div className="flex flex-wrap items-start justify-between gap-3">
          <Div className="flex min-w-0 flex-col gap-0.5">
            {data.companyName && (
              <Span className="text-sm text-muted-foreground">
                {data.companyName}
              </Span>
            )}
            <Span className="text-xl font-semibold [overflow-wrap:anywhere]">
              {`${t("widget.quote")} ${data.estimateNumber}`}
            </Span>
            {data.title && (
              <Span className="text-sm [overflow-wrap:anywhere]">
                {data.title}
              </Span>
            )}
          </Div>
          <StatusPill
            status={data.status}
            variant={documentStatusVariant(data.status)}
            label={paymentT(data.status)}
          />
        </Div>
        <Div className="flex flex-wrap items-end justify-between gap-3 border-t pt-4">
          <Div className="flex flex-col gap-0.5">
            {data.customerName && (
              <Span className="text-sm">
                {`${t("widget.preparedFor")} ${data.customerName}`}
              </Span>
            )}
            {data.sentAt && (
              <Span className="text-sm text-muted-foreground">
                {`${t("get.response.sentAt")}: ${formatDocDate(data.sentAt, locale)}`}
              </Span>
            )}
            {data.validUntil && (
              <Span className="text-sm text-muted-foreground">
                {`${t("get.response.validUntil")}: ${formatDocDate(data.validUntil, locale)}`}
              </Span>
            )}
          </Div>
          <Div className="ml-auto flex flex-col items-end gap-0.5">
            <Span className="text-sm text-muted-foreground">
              {t("get.response.total")}
            </Span>
            <Span className="whitespace-nowrap text-3xl font-semibold tabular-nums">
              {money(data.total)}
            </Span>
          </Div>
        </Div>
      </Div>

      {data.lines.length > 0 && (
        <Div className="overflow-hidden rounded-xl border bg-card">
          <Div className="hidden grid-cols-[minmax(0,1fr)_5rem_8rem_8rem] gap-3 bg-muted/40 px-4 py-2 text-xs font-medium text-muted-foreground @md:grid">
            <Span>{t("get.response.lineDescription")}</Span>
            <Span className="text-right">{t("get.response.quantity")}</Span>
            <Span className="text-right">{t("get.response.unitPrice")}</Span>
            <Span className="text-right">{t("get.response.lineTotal")}</Span>
          </Div>
          {data.lines.map((line, index) => (
            <Div
              key={line.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 border-t px-4 py-3 text-sm first:border-t-0 @md:grid-cols-[minmax(0,1fr)_5rem_8rem_8rem] @md:first:border-t"
            >
              {sectionStarts(data.lines)[index] && (
                <Span className="col-span-full text-xs font-semibold text-muted-foreground">
                  {sectionStarts(data.lines)[index]}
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
          <Div className="flex justify-end border-t px-4 py-3">
            <Div className="flex w-full max-w-xs flex-col gap-1.5 text-sm">
              <Div className="flex justify-between gap-2">
                <Span className="text-muted-foreground">
                  {t("get.response.subtotal")}
                </Span>
                <Span className="tabular-nums">{money(data.subtotal)}</Span>
              </Div>
              {data.taxAmount > 0 && (
                <Div className="flex justify-between gap-2">
                  <Span className="text-muted-foreground">
                    {t("get.response.taxAmount")}
                  </Span>
                  <Span className="tabular-nums">{money(data.taxAmount)}</Span>
                </Div>
              )}
              <Div className="flex justify-between gap-2 border-t pt-1.5 font-semibold">
                <Span>{t("get.response.total")}</Span>
                <Span className="tabular-nums">{money(data.total)}</Span>
              </Div>
            </Div>
          </Div>
        </Div>
      )}

      {data.notes && (
        <P className="whitespace-pre-line rounded-xl border bg-card p-4 text-sm text-muted-foreground [overflow-wrap:anywhere]">
          {data.notes}
        </P>
      )}
      {data.terms && (
        <Div className="flex flex-col gap-1 rounded-xl border bg-card p-4">
          <Span className="text-sm font-medium">{t("get.response.terms")}</Span>
          <P className="whitespace-pre-line text-sm text-muted-foreground [overflow-wrap:anywhere]">
            {data.terms}
          </P>
        </Div>
      )}

      {data.canRespond ? (
        <Div className="flex flex-col gap-3 rounded-xl border bg-card p-5">
          <Span className="text-sm">{t("widget.respondHint")}</Span>
          <Div className="flex flex-wrap gap-2">
            <Button
              type="button"
              className="min-h-10"
              onClick={() => respond("accept")}
            >
              {t("widget.accept")}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="min-h-10"
              onClick={() => respond("decline")}
            >
              {t("widget.decline")}
            </Button>
          </Div>
        </Div>
      ) : outcome ? (
        <Div className="flex flex-col gap-1 rounded-xl border bg-muted/30 p-5">
          <Span className="text-sm font-medium">{outcome}</Span>
          {data.declineReason && (
            <P className="whitespace-pre-line text-sm text-muted-foreground [overflow-wrap:anywhere]">
              {data.declineReason}
            </P>
          )}
          {data.status === EstimateStatus.EXPIRED && data.companyEmail && (
            <Span className="text-sm text-muted-foreground">
              {t("widget.expiredContact", { email: data.companyEmail })}
            </Span>
          )}
        </Div>
      ) : null}
    </Div>
  );
}
