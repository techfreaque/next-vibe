import { readableFileName } from "next-vibe/agent/cortex/_shared/file-name-link";
import type { CortexOverviewFile } from "next-vibe/agent/cortex/list/overview/definition";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Pencil } from "next-vibe/ui/components/icons/Pencil";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { EntryBadges } from "./entry-badges";
import { Origin } from "./origin";

/** One note: its name, what it says, and who wrote it. */
export function FileRow({
  file,
  name,
  quiet = false,
  locale,
  onOpen,
  onEdit,
}: {
  file: Partial<CortexOverviewFile> & Pick<CortexOverviewFile, "path">;
  /** Real name where the list knows it. */
  name?: string;
  /** Beside something that matters more. */
  quiet?: boolean;
  locale: CountryLanguage;
  onOpen: (path: string) => void;
  /** Opens it ready to be corrected. */
  onEdit?: (path: string) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const shown = name ?? file.title ?? readableFileName(file.path, locale);
  const row = (
    <Button
      type="button"
      variant="ghost"
      size="unset"
      title={file.path}
      onClick={() => onOpen(file.path)}
      className="-mx-2 min-w-0 flex-1 flex-col items-stretch gap-0.5 whitespace-normal rounded-md px-2 py-2 text-left font-normal"
    >
      <Span className="flex flex-wrap items-baseline gap-x-3">
        <Span className="flex min-w-0 items-baseline gap-2">
          <Span
            className={cn(
              "[overflow-wrap:anywhere]",
              quiet ? "text-foreground/80" : "font-medium",
            )}
          >
            {shown}
          </Span>
          <EntryBadges
            pinned={file.pinned === true}
            protectionMode={file.protectionMode}
            locale={locale}
          />
        </Span>
        <Origin
          lastChange={file.lastChange}
          updatedAt={file.updatedAt}
          locale={locale}
          className="text-xs text-muted-foreground"
        />
      </Span>
      {file.excerpt && !quiet ? (
        <Span className="line-clamp-2 text-sm text-muted-foreground [overflow-wrap:anywhere]">
          {file.excerpt}
        </Span>
      ) : null}
    </Button>
  );
  return onEdit ? (
    <Div className="flex max-w-3xl items-start gap-3">
      {row}
      <Button
        type="button"
        variant="ghost"
        size="unset"
        aria-label={t("start.correct", { name: shown })}
        title={t("start.correct", { name: shown })}
        onClick={() => onEdit(file.path)}
        className="mt-0.5 h-9 w-9 shrink-0 text-muted-foreground"
      >
        <Pencil className="h-4 w-4" />
      </Button>
    </Div>
  ) : (
    row
  );
}
