import { readableFileName } from "next-vibe/agent/cortex/_shared/readable-file-name";
import type { CortexOverviewFile } from "next-vibe/agent/cortex/list/overview/definition";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Pencil } from "next-vibe/ui/components/icons/Pencil";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useIsOnline } from "next-vibe/unified-ui/hooks/online-manager";
import type { JSX, ReactNode } from "react";

import { EntryBadges } from "./entry-badges";
import { Origin } from "./entry-origin";

/** The pencil of a note, where the keyboard goes back to. */
export function correctId(path: string): string {
  return `correct:${path}`;
}

/** One note: its name, what it says, and who wrote it. */
export function FileRow({
  file,
  name,
  quiet = false,
  fits = true,
  locale,
  onOpen,
  onEdit,
  editor,
  onUndo,
}: {
  file: Partial<CortexOverviewFile> & Pick<CortexOverviewFile, "path">;
  /** Real name where the list knows it. */
  name?: string;
  /** Beside something that matters more. */
  quiet?: boolean;
  /** A rule that is loaded whole. */
  fits?: boolean;
  locale: CountryLanguage;
  onOpen: (path: string) => void;
  /** Its text becomes a field. */
  onEdit?: (path: string) => void;
  /** Takes the place of what the note says, while it is corrected. */
  editor?: ReactNode;
  /** It was corrected just now: takes that back. */
  onUndo?: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const connected = useIsOnline();
  const shown = name ?? file.title ?? readableFileName(file.path, locale);
  const label = (
    <Span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
      <Span
        className={cn(
          "line-clamp-2 [overflow-wrap:anywhere]",
          quiet ? "text-foreground/80" : "font-medium",
        )}
      >
        {shown}
      </Span>
      <EntryBadges
        pinned={file.pinned === true}
        fits={fits}
        protectionMode={file.protectionMode}
        locale={locale}
      />
    </Span>
  );
  const origin = (
    <Origin
      lastChange={file.lastChange}
      updatedAt={file.updatedAt}
      locale={locale}
      linked={onEdit !== undefined}
      className="text-sm text-muted-foreground"
    />
  );
  const excerpt =
    file.excerpt && !quiet ? (
      <Span
        className={cn(
          "line-clamp-2 text-sm [overflow-wrap:anywhere]",
          // Where it can be corrected, what it says is the main thing.
          onEdit ? "text-foreground" : "text-muted-foreground",
        )}
      >
        {file.excerpt}
      </Span>
    ) : null;
  if (!onEdit) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="unset"
        title={shown}
        onClick={() => onOpen(file.path)}
        className="-mx-2 min-w-0 flex-col items-stretch gap-0.5 whitespace-normal rounded-md px-2 py-2 text-left font-normal"
      >
        <Span className="flex flex-wrap items-baseline gap-x-3">
          {label}
          {origin}
        </Span>
        {excerpt}
      </Button>
    );
  }
  return (
    <Div
      className={cn(
        "relative -mx-2 grid max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 rounded-md px-2 py-2",
        !editor && "hover:bg-accent",
      )}
    >
      <Div
        className={cn(
          "flex items-start gap-2",
          editor ? "col-span-2" : "col-start-1 [@media(hover:none)]:col-span-2",
        )}
      >
        <Button
          type="button"
          variant="ghost"
          size="unset"
          title={shown}
          onClick={() => onOpen(file.path)}
          className={cn(
            "min-w-0 whitespace-normal text-left font-normal hover:bg-transparent",
            // The whole row opens the note. "Correct" lies on top of it.
            !editor && "after:absolute after:inset-0 after:rounded-md",
          )}
        >
          {label}
        </Button>
        {onUndo && !editor ? (
          <>
            <Span className="ml-auto flex shrink-0 items-center gap-1 text-xs font-medium leading-5">
              <Check className="h-3.5 w-3.5" />
              {t("file.saved")}
            </Span>
            <Button
              type="button"
              variant="link"
              size="unset"
              aria-label={`${t("done.undo")}: ${shown}`}
              title={t("done.undoKeys")}
              onClick={onUndo}
              className="relative z-10 mt-px shrink-0 text-xs leading-5 before:absolute before:-inset-3"
            >
              {t("done.undo")}
            </Button>
          </>
        ) : null}
      </Div>
      {editor ? (
        <Div className="col-span-2">{editor}</Div>
      ) : (
        <>
          {excerpt ? (
            <Div className="col-start-1 flex min-w-0 [@media(hover:none)]:col-span-2">
              {excerpt}
            </Div>
          ) : null}
          <Div className="col-start-1 min-w-0">{origin}</Div>
          <Button
            id={correctId(file.path)}
            type="button"
            variant="outline"
            size="unset"
            // What is typed is saved only with a connection.
            disabled={!connected}
            aria-label={t("start.edit", { name: shown })}
            title={
              connected
                ? t("start.edit", { name: shown })
                : t("needsConnection")
            }
            onClick={() => onEdit(file.path)}
            className={cn(
              "relative z-10 col-start-2 gap-1.5 text-xs font-medium",
              // Beside the text with a mouse. For a finger as high as it has to
              // be, below the text, which keeps the whole width.
              "[@media(hover:hover)]:row-span-3 [@media(hover:hover)]:row-start-1 [@media(hover:hover)]:h-8 [@media(hover:hover)]:self-start [@media(hover:hover)]:px-2.5",
              "[@media(hover:none)]:h-11 [@media(hover:none)]:px-4",
            )}
          >
            <Pencil className="h-3.5 w-3.5" />
            {t("file.edit")}
          </Button>
        </>
      )}
    </Div>
  );
}
