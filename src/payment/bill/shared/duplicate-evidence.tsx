"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetResponseOnly,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { scopedTranslation } from "../list/i18n";
import type { BillDuplicatePair, BillDuplicateRecord } from "./duplicate-types";

function DuplicateBill({ bill }: { bill: BillDuplicateRecord }): JSX.Element {
  const locale = useWidgetLocale();
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const openRelated = useRelatedEntityNavigation();
  const { t } = scopedTranslation.scopedT(locale);
  const reference = bill.reference ?? t("duplicates.noReference");
  const details = new Intl.ListFormat(stableIntlLocale(locale), {
    style: "short",
    type: "unit",
  });
  const datesAndAmount = details.format([
    formatDocDate(bill.date, locale),
    formatMoney(bill.total, bill.currency, locale),
  ]);
  const intakeAndStatus = details.format([
    t(`duplicates.source.${bill.source}`),
    bill.reversed ? t("duplicates.reversed") : t(bill.status),
    ...(bill.archived ? [t("duplicates.archived")] : []),
  ]);

  return (
    <Div className="flex min-w-0 flex-col items-start gap-1">
      {isInteractive && !responseOnly ? (
        <Button
          type="button"
          variant="link"
          className="h-auto min-h-9 max-w-full whitespace-normal p-0 text-start"
          onClick={() =>
            openRelated(
              () =>
                import("../[billId]/get/definition").then(
                  ({ default: detail }) => detail.GET,
                ),
              { urlPathParams: { billId: bill.id } },
            )
          }
        >
          {reference}
        </Button>
      ) : (
        <Span className="font-medium">{reference}</Span>
      )}
      <Span className="break-words text-sm">{bill.supplier}</Span>
      <Span className="text-sm text-muted-foreground">{datesAndAmount}</Span>
      <Span className="text-sm text-muted-foreground">{intakeAndStatus}</Span>
    </Div>
  );
}

export function BillDuplicateEvidence({
  pairs,
  detail = false,
}: {
  pairs: BillDuplicatePair[];
  detail?: boolean;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <SectionGroup title={t("duplicates.matches")}>
      {pairs.length === 0 && (
        <P className="text-sm text-muted-foreground">{t("duplicates.empty")}</P>
      )}
      {pairs.map(({ first, second, exact, evidence }) => {
        const reasons = [
          evidence.original && t("duplicates.sameOriginal"),
          evidence.reference && t("duplicates.sameReference"),
          evidence.referenceVariant && t("duplicates.similarReference"),
          evidence.sameAmountAndDate && t("duplicates.sameAmountAndDate"),
        ].filter((reason) => reason !== false);
        return (
          <Div
            key={`${first.id}/${second.id}`}
            className="flex min-w-0 flex-col gap-2 rounded-lg border p-3"
          >
            <P className="text-sm font-medium">
              {t(exact ? "duplicates.exact" : "duplicates.possible")}
            </P>
            <P className="text-sm text-muted-foreground">
              {new Intl.ListFormat(stableIntlLocale(locale)).format(reasons)}
            </P>
            <Div className="grid gap-3 sm:grid-cols-2">
              {!detail && <DuplicateBill bill={first} />}
              <DuplicateBill bill={second} />
            </Div>
          </Div>
        );
      })}
    </SectionGroup>
  );
}
