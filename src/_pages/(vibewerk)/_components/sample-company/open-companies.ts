import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { useCallback, useSyncExternalStore } from "react";

import type { AppSamples } from "@/_pages/_components/samples/app-samples";

import type { Field } from "../fields";
import type { SampleCompany } from "./company";

/**
 * The sample companies a visitor has worked in. They live as long as the page:
 * a note that is closed and opened again finds its records as they were left.
 */
const open = new Map<string, SampleCompany>();
const readers = new Set<() => void>();

function tell(): void {
  for (const reader of readers) {
    reader();
  }
}

function keyOf(field: Field, locale: CountryLanguage): string {
  return `${field}/${locale}`;
}

export function openCompany(
  field: Field,
  locale: CountryLanguage,
  create: () => SampleCompany,
): SampleCompany {
  const key = keyOf(field, locale);
  const known = open.get(key);
  if (known) {
    return known;
  }
  const company = create();
  open.set(key, company);
  company.onChange(tell);
  return company;
}

/** Puts every record of a company back to how the visitor first saw it. */
export function resetSampleCompany(field: Field): void {
  for (const [key, company] of open) {
    if (company.field === field) {
      open.delete(key);
    }
  }
  tell();
}

/**
 * The records as the visitor left them, for the parts of a page that show the
 * same company. Undefined until they changed something in it.
 */
export function useSampleRecords(
  field: Field,
  locale: CountryLanguage,
): AppSamples | undefined {
  const subscribe = useCallback((reader: () => void) => {
    readers.add(reader);
    return (): void => {
      readers.delete(reader);
    };
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => open.get(keyOf(field, locale))?.records,
    () => undefined,
  );
}
