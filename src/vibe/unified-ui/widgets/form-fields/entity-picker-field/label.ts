import type { CountryLanguage } from "../../../../core/i18n/core/config";
import type { WidgetData } from "../../../../core/utils/json";

/**
 * A picker selects by name, so the label never says "ID":
 * "Company ID" reads "Company", "Produkt-ID" reads "Produkt".
 */
export function pickerFieldLabel(label: string): string {
  const stripped = label.replace(/(?:\s+|[-‑])id$/iu, "").trim();
  return stripped || label;
}

/**
 * The label as it reads inside a sentence ("Select company"): languages that
 * write common nouns in lower case lower the first letter, unless the word is
 * an acronym ("VAT rate", "IBAN"). German keeps its capitalised nouns.
 */
export function pickerButtonLabel(
  label: string,
  locale: CountryLanguage,
): string {
  if (locale.startsWith("de")) {
    return label;
  }
  const first = label.charAt(0);
  const second = label.charAt(1);
  if (!first || second.toLocaleUpperCase() === second) {
    return label;
  }
  return first.toLocaleLowerCase(locale) + label.slice(1);
}

export function readPickedString(
  value: WidgetData,
  key: string,
): string | undefined {
  if (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  ) {
    const entry = value[key];
    return typeof entry === "string" ? entry : undefined;
  }
  return undefined;
}

/** What a person calls the row of a list. */
export function pickedRowLabel(
  row: WidgetData,
  labelField: string,
): string | undefined {
  return (
    readPickedString(row, labelField) ??
    readPickedString(row, "name") ??
    readPickedString(row, "title") ??
    readPickedString(row, "label")
  );
}

/** The row with this id, wherever the answer of a list holds its rows. */
export function findRowById(
  data: WidgetData,
  id: string,
): WidgetData | undefined {
  if (data === null || typeof data !== "object" || data instanceof Date) {
    return undefined;
  }
  if (readPickedString(data, "id") === id) {
    return data;
  }
  for (const child of Object.values(data)) {
    const row = findRowById(child, id);
    if (row !== undefined) {
      return row;
    }
  }
  return undefined;
}
