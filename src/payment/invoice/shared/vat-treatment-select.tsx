"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { DocumentField } from "@/finance/document-form";
import { VatTreatment, type VatTreatmentDB } from "@/tax/compliance/enum";

import { scopedTranslation } from "../create/i18n";
import { invoiceDraftFields } from "./draft-fields";

type Treatment = (typeof VatTreatmentDB)[number];

/** How VAT applies to an invoice: domestic, reverse charge, export or exempt. */
export function VatTreatmentSelect({
  value,
  disabled,
  onChange,
}: {
  value: Treatment | undefined;
  disabled?: boolean;
  onChange: (treatment: Treatment) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const { options } = invoiceDraftFields.vatTreatment;
  return (
    <DocumentField
      label={t("vatTreatment.label")}
      help={t("vatTreatment.description")}
    >
      <Select
        disabled={disabled}
        value={value ?? VatTreatment.DOMESTIC}
        onValueChange={(choice) => {
          const option = options.find((entry) => entry.value === choice);
          if (option) {
            onChange(option.value);
          }
        }}
      >
        <SelectTrigger className="h-10" aria-label={t("vatTreatment.label")}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {t(option.label)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </DocumentField>
  );
}
