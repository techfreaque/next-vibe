"use client";

import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useEffect } from "react";

import { DocumentField } from "@/finance/document-form";
import { DocumentVatPicker } from "@/finance/document-vat-picker";
import {
  newLineVatRate,
  useDocumentVatRates,
} from "@/finance/document-vat-rates";

import { scopedTranslation } from "./create/i18n";

/** The company's own VAT rates by name instead of a number to type. */
export function ProductVatField({
  companyId,
  value,
  suggest = false,
  disabled,
  error,
  onChange,
}: {
  companyId: string | undefined;
  value: number | undefined;
  /** Start a new product at the usual rate: an empty one would invoice 0%. */
  suggest?: boolean;
  disabled?: boolean;
  error?: string;
  onChange: (rate: number, typed: boolean) => void;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const rates = useDocumentVatRates(companyId, true);
  const usual = newLineVatRate(rates, []);
  const waiting = suggest && value === undefined && rates.length > 0;
  useEffect(() => {
    if (waiting) {
      onChange(usual, false);
    }
  }, [onChange, usual, waiting]);
  return (
    <DocumentField label={t("post.defaultTaxRate.label")} error={error}>
      <DocumentVatPicker
        rates={rates}
        value={value ?? 0}
        label={t("post.defaultTaxRate.label")}
        manualLabel={t("post.widget.otherRate")}
        disabled={disabled}
        invalid={Boolean(error)}
        onChange={(rate) => onChange(rate, true)}
      />
    </DocumentField>
  );
}
