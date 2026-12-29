import { useFileOpener } from "next-vibe/agent/cortex/_shared/file-opener";
import { readableFileName } from "next-vibe/agent/cortex/_shared/readable-file-name";
import { RelativeDate } from "next-vibe/agent/cortex/_shared/relative-date";
import type { CortexLastChange } from "next-vibe/agent/cortex/revisions/constants";
import { CortexRevisionSource } from "next-vibe/agent/cortex/revisions/enum";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

/** Who made a change, in a word or two. */
const SOURCE_LABELS = {
  [CortexRevisionSource.USER]: "origin.you",
  [CortexRevisionSource.AI]: "origin.ai",
  [CortexRevisionSource.BACKGROUND]: "origin.background",
  [CortexRevisionSource.SYNC]: "origin.sync",
} as const;

/** Where a change came about: a chat, a task of the assistant, or a night. */
function originLabel(
  { from, at }: { from: string; at: Date | string },
  t: ReturnType<typeof scopedTranslation.scopedT>["t"],
  locale: CountryLanguage,
): string {
  if (!from.startsWith("/threads/")) {
    return readableFileName(from, locale);
  }
  return t(
    from.startsWith(`/threads/${DefaultFolderId.BACKGROUND}/`)
      ? "origin.fromRun"
      : "origin.fromChat",
    {
      date: new Date(at).toLocaleDateString(stableIntlLocale(locale), {
        dateStyle: "medium",
      }),
    },
  );
}

/**
 * "Your AI, 2 hours ago", and where `linked` the way to the chat it comes
 * from. The exact time shows on hover.
 */
export function Origin({
  lastChange,
  updatedAt,
  locale,
  linked = false,
  className,
}: {
  lastChange: CortexLastChange | undefined;
  updatedAt: Date | string | undefined;
  locale: CountryLanguage;
  /** Off inside something that is a button itself. */
  linked?: boolean;
  className?: string;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const opener = useFileOpener();
  const at = lastChange?.at ?? updatedAt;
  if (!at) {
    return null;
  }
  const source = lastChange?.source;
  const from = linked && opener ? lastChange?.from : undefined;
  const when = (
    <RelativeDate
      at={at}
      locale={locale}
      className={className}
      say={
        source
          ? (date): string =>
              t("origin.byWhen", { who: t(SOURCE_LABELS[source]), when: date })
          : undefined
      }
    />
  );
  return from ? (
    <Span className={cn("flex flex-wrap items-baseline gap-x-2", className)}>
      {when}
      <Button
        type="button"
        variant="link"
        size="unset"
        // Above the row, which is a button too, and easy to hit with a finger.
        className="relative z-10 whitespace-normal text-left text-[length:inherit] font-normal before:absolute before:-inset-x-1 before:-inset-y-2"
        onClick={() => opener?.open(from)}
      >
        {originLabel({ from, at }, t, locale)}
      </Button>
    </Span>
  ) : (
    when
  );
}
