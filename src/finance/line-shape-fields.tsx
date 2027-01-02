"use client";

/** Position, unit and section of one line, as every line form asks for them. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import type { JSX } from "react";

import { scopedTranslation } from "@/products/i18n";

import { LINE_UNITS, type LineShape, unitName } from "./line-shape";

/** A select needs a value for "none". */
const NO_UNIT = "none";

export function LineShapeFields({
  value,
  locale,
  disabled,
  onChange,
}: {
  value: LineShape;
  locale: CountryLanguage;
  disabled?: boolean;
  onChange: (change: LineShape) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="grid min-w-0 grid-cols-2 gap-2 @2xl:grid-cols-[7rem_10rem_minmax(0,20rem)]">
      <Input
        className="h-10"
        aria-label={t("documentLine.positionNumber")}
        placeholder={t("documentLine.positionNumber")}
        maxLength={20}
        value={value.positionNumber ?? ""}
        disabled={disabled}
        onChangeText={(positionNumber) => onChange({ positionNumber })}
      />
      <Select
        disabled={disabled}
        value={value.unit ?? NO_UNIT}
        onValueChange={(chosen) =>
          onChange({
            unit: LINE_UNITS.find((unit) => unit === chosen) ?? null,
          })
        }
      >
        <SelectTrigger className="h-10" aria-label={t("documentLine.unit")}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NO_UNIT}>{t("documentLine.noUnit")}</SelectItem>
          {LINE_UNITS.map((unit) => (
            <SelectItem key={unit} value={unit}>
              {unitName(unit, locale)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        className="col-span-2 h-10 @2xl:col-span-1"
        aria-label={t("documentLine.section")}
        placeholder={t("documentLine.section")}
        maxLength={120}
        value={value.section ?? ""}
        disabled={disabled}
        onChangeText={(section) => onChange({ section })}
      />
    </Div>
  );
}
