import { getPreferredName } from "../../core/core-utils/path";
import type { CountryLanguage } from "../../core/i18n/core/config";
import { getLanguageFromLocale } from "../../core/i18n/core/language-utils";
import type { CategoryDefinitionSerialized } from "../category-types";

/** Search phrases are display metadata and only attach to admitted catalog entries. */
export function indexCatalogSearchMetadata(
  categories: readonly CategoryDefinitionSerialized[],
  locale: CountryLanguage,
): {
  searchTerms: ReadonlyMap<string, readonly string[]>;
  toolCopy: ReadonlyMap<string, { title: string; description: string }>;
} {
  const language = getLanguageFromLocale(locale);
  const searchTerms = new Map<string, string[]>();
  const toolCopy = new Map<string, { title: string; description: string }>();
  for (const category of categories) {
    for (const [alias, terms] of Object.entries(category.searchTerms ?? {})) {
      if (terms) {
        const key = getPreferredName(alias);
        // German bookkeeping words (Umsatzsteuer, Buchung, Rechnung) find
        // their tool in every language: owners often think in them.
        searchTerms.set(key, [
          ...(searchTerms.get(key) ?? []),
          ...terms[language],
          ...(language === "de" ? [] : terms.de),
        ]);
      }
    }
    for (const [alias, copy] of Object.entries(category.toolCopy ?? {})) {
      if (copy) {
        toolCopy.set(getPreferredName(alias), copy[language]);
      }
    }
  }
  return { searchTerms, toolCopy };
}
