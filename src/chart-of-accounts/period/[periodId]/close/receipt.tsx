"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import type { JSX } from "react";
import type { z } from "zod";

import { scopedTranslation } from "./i18n";
import type { closeReceiptSchema } from "./model";

export function CloseReceipt({
  receipt,
  locale,
}: {
  receipt: z.infer<typeof closeReceiptSchema>;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const formatter = new Intl.DateTimeFormat(toIntlLocale(locale), {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  return (
    <SectionGroup title={t("checklist.receipt")}>
      <DetailGrid columns={2}>
        <DetailField
          label={t("checklist.actor")}
          value={receipt.actorName ?? receipt.closedByUserId}
        />
        <DetailField
          label={t("checklist.time")}
          value={formatter.format(new Date(receipt.closedAt))}
        />
        <DetailField
          label={t("checklist.accrualEvidence")}
          value={receipt.accrualEvidence}
        />
        <DetailField
          label={t("checklist.bank")}
          value={number.format(receipt.checks.bank.count)}
        />
        <DetailField
          label={t("checklist.bills")}
          value={number.format(receipt.checks.bills.count)}
        />
        <DetailField
          label={t("checklist.drafts")}
          value={number.format(receipt.checks.drafts.count)}
        />
        <DetailField
          label={t("checklist.vat")}
          value={
            receipt.checks.vat
              ? number.format(receipt.checks.vat.count)
              : t("checklist.vatUnavailable")
          }
        />
      </DetailGrid>
    </SectionGroup>
  );
}
