import { RelativeDate } from "next-vibe/agent/cortex/_shared/relative-date";
import type { CortexLastChange } from "next-vibe/agent/cortex/revisions/constants";
import { CortexRevisionSource } from "next-vibe/agent/cortex/revisions/enum";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";

/** Who made a change, in a word or two. */
const SOURCE_LABELS = {
  [CortexRevisionSource.USER]: "origin.you",
  [CortexRevisionSource.AI]: "origin.ai",
  [CortexRevisionSource.BACKGROUND]: "origin.background",
  [CortexRevisionSource.SYNC]: "origin.sync",
} as const;

/** "Your AI, 2 hours ago". The exact time shows on hover. */
export function Origin({
  lastChange,
  updatedAt,
  locale,
  className,
}: {
  lastChange: CortexLastChange | undefined;
  updatedAt: Date | string | undefined;
  locale: CountryLanguage;
  className?: string;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const at = lastChange?.at ?? updatedAt;
  if (!at) {
    return null;
  }
  const source = lastChange?.source;
  return (
    <RelativeDate
      at={at}
      locale={locale}
      className={className}
      say={
        source
          ? (when): string =>
              t("origin.byWhen", { who: t(SOURCE_LABELS[source]), when })
          : undefined
      }
    />
  );
}
