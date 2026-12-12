import { expect, it } from "bun:test";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import {
  CreditHistoryDirection,
  CreditHistorySource,
  CreditHistoryUsageKind,
  CreditTransactionType,
} from "../../enum";
import { scopedTranslation as creditsScoped } from "../../i18n";
import exportDefinition from "./definition";

it("keeps all filter inputs in the export request", () => {
  const filters = {
    direction: CreditHistoryDirection.OUT,
    usageKind: CreditHistoryUsageKind.IMAGE,
    source: CreditHistorySource.PURCHASE,
    typeFilter: CreditTransactionType.USAGE,
    packId: crypto.randomUUID(),
    from: "2026-02-02",
    to: "2026-02-03",
  };
  expect(exportDefinition.GET.requestSchema.parse(filters)).toEqual(filters);
  expect(
    exportDefinition.GET.requestSchema.safeParse({
      from: "2026-02-30",
    }).success,
  ).toBe(false);
});

it("uses the ledger's labels and option text across all supported languages", () => {
  const locales: CountryLanguage[] = [
    "en-US",
    "de-DE",
    "pl-PL",
    "fr-FR",
    "it-IT",
    "es-ES",
    "sk-SK",
    "hi-IN",
    "pt-BR",
    "id-ID",
  ];
  const { direction, usageKind, source, packId } =
    exportDefinition.GET.fields.children;
  const keys = [
    direction.label,
    usageKind.label,
    source.label,
    packId.label,
    CreditHistoryDirection.OUT,
    CreditHistoryUsageKind.IMAGE,
    CreditHistorySource.GRANT,
  ];
  for (const locale of locales) {
    const { t } = exportDefinition.GET.scopedTranslation.scopedT(locale);
    const { t: ledgerT } = creditsScoped.scopedT(locale);
    for (const key of keys) {
      expect(t(key)).toBe(ledgerT(key));
      expect(t(key)).not.toBe(key);
    }
  }
});
