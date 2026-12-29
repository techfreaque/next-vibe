import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { createScopedTranslation } from "next-vibe/core/i18n/core/scoped-translation";

const reversalTemplates = {
  en: { reversal: "Reversal of {{entryNumber}}: {{description}}" },
  de: { reversal: "Storno zu {{entryNumber}}: {{description}}" },
  es: { reversal: "Reversión del asiento {{entryNumber}}: {{description}}" },
  fr: { reversal: "Contrepassation de {{entryNumber}} : {{description}}" },
  it: {
    reversal: "Storno della registrazione {{entryNumber}}: {{description}}",
  },
  pl: { reversal: "Storno zapisu {{entryNumber}}: {{description}}" },
  sk: { reversal: "Storno zápisu {{entryNumber}}: {{description}}" },
};
const descriptionTranslations = createScopedTranslation(reversalTemplates);
const reversalPrefixes = Object.values(reversalTemplates).map(({ reversal }) =>
  reversal.slice(0, reversal.indexOf("{{entryNumber}}")),
);

/** Read old stored descriptions, which used the writer’s language. */
export function readReversedDescription(text: string): string | undefined {
  const prefix = reversalPrefixes.find((candidate) =>
    text.startsWith(candidate),
  );
  if (!prefix) {
    return undefined;
  }
  const separator = text.indexOf(": ", prefix.length);
  const reference = text.slice(prefix.length, separator).trim();
  return separator >= 0 && reference && !/\s/u.test(reference)
    ? text.slice(separator + 2)
    : undefined;
}

export function describeJournalReversal(
  locale: CountryLanguage,
  entryNumber: string,
  description: string,
): string {
  return descriptionTranslations.scopedT(locale).t("reversal", {
    entryNumber,
    description,
  });
}
