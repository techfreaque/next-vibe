"use client";

import { RelativeDate } from "next-vibe/agent/cortex/_shared/relative-date";
import { CORTEX_REVISION_LIMITS_PER_FILE } from "next-vibe/agent/cortex/revisions/constants";
import revisionsDefinitions from "next-vibe/agent/cortex/revisions/definition";
import { CortexRevisionOperation } from "next-vibe/agent/cortex/revisions/enum";
import {
  FromTo,
  operationLabel,
} from "next-vibe/agent/cortex/revisions/from-to";
import { scopedTranslation as revisionsScopedTranslation } from "next-vibe/agent/cortex/revisions/i18n";
import { LoadFailed } from "next-vibe/agent/cortex/revisions/load-failed";
import { RestoreVersionButton } from "next-vibe/agent/cortex/revisions/restore/widget";
import { CORTEX_REVISION_SOURCE_LABELS } from "next-vibe/agent/cortex/revisions/source-labels";
import viewDefinitions from "next-vibe/agent/cortex/revisions/view/definition";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { History } from "next-vibe/ui/components/icons/History";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, type ReactNode, useMemo, useState } from "react";

import { FileText } from "../file/file-content";
import { NeedsConnection } from "../needs-connection";
import { DiffView } from "./diff-view";

const MINUTE_MS = 60_000;
const minuteOf = (at: Date | string): number =>
  Math.floor(new Date(at).getTime() / MINUTE_MS);

interface HistoryPanelProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  path: string;
  /** The open tab has unsaved edits: a restore would overwrite them. */
  isDirty: boolean;
  /** The version looked at. */
  selected: string | null;
  onSelect: (revisionId: string | null) => void;
  /** The version opens below its line. Off where it is shown beside the list. */
  inline: boolean;
}

/**
 * Every stored version of one file: what each change did, and the way back to
 * it. A restore refetches the history and the open file by itself.
 */
export function HistoryPanel({
  locale,
  user,
  logger,
  path,
  isDirty,
  selected,
  onSelect,
  inline,
}: HistoryPanelProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: tr } = revisionsScopedTranslation.scopedT(locale);

  const history = useEndpoint(
    revisionsDefinitions,
    useMemo(
      () => ({
        read: {
          initialState: { path },
          queryOptions: { staleTime: 0, refetchOnWindowFocus: false },
        },
      }),
      [path],
    ),
    logger,
    user,
  );
  const data = history.read?.data;
  const response = history.read?.response;

  return (
    <Div className="flex h-full min-h-0 flex-col">
      <Div className="min-h-0 flex-1 overflow-y-auto">
        {!data ? (
          <NeedsConnection loaded={false} locale={locale}>
            {response?.success === false ? (
              <LoadFailed
                endpoint={revisionsDefinitions.GET}
                name={t("file.history")}
              />
            ) : (
              <Div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t("history.loading")}
              </Div>
            )}
          </NeedsConnection>
        ) : (
          <Div className="flex flex-col gap-2 p-3">
            {!data.fileExists && (
              <Span className="rounded-md border bg-muted/40 px-3 py-2 text-xs">
                {tr("widget.fileGone")}
              </Span>
            )}
            {data.revisions.length === 0 ? (
              <EmptyBlock
                icon={<History className="h-8 w-8" />}
                title={tr("widget.emptyTitle")}
                message={tr("widget.emptyMessage", {
                  perFile: CORTEX_REVISION_LIMITS_PER_FILE,
                })}
              />
            ) : (
              data.revisions.map((revision, at, all) => {
                const { firstChange } = revision;
                // The time does not tell these apart.
                const isSameMinute = [all[at - 1], all[at + 1]].some(
                  (next) =>
                    next !== undefined &&
                    minuteOf(next.createdAt) === minuteOf(revision.createdAt),
                );
                const isSelected = selected === revision.revisionId;
                return (
                  <Div
                    key={revision.revisionId}
                    className={cn(
                      "rounded-md border",
                      isSelected ? "border-primary/50 bg-primary/5" : "",
                    )}
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      aria-expanded={inline ? isSelected : undefined}
                      aria-pressed={inline ? undefined : isSelected}
                      onClick={() =>
                        onSelect(isSelected ? null : revision.revisionId)
                      }
                      className="h-auto w-full flex-col items-start gap-1 px-3 py-2 text-left font-normal"
                    >
                      <Div className="flex w-full items-center gap-2">
                        <RelativeDate
                          at={revision.createdAt}
                          locale={locale}
                          className="truncate text-sm font-medium"
                        />
                        <Span
                          className="flex-1 text-xs text-muted-foreground"
                          suppressHydrationWarning
                        >
                          {new Date(revision.createdAt).toLocaleTimeString(
                            stableIntlLocale(locale),
                            { timeStyle: "short" },
                          )}
                        </Span>
                        {revision.isCurrent ? (
                          <Span className="shrink-0 text-xs text-muted-foreground">
                            {tr("widget.current")}
                          </Span>
                        ) : null}
                      </Div>
                      <Div className="flex w-full flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        {revision.source ? (
                          <Span>
                            {tr(CORTEX_REVISION_SOURCE_LABELS[revision.source])}
                          </Span>
                        ) : null}
                        {revision.operation ? (
                          <StatusPill
                            status={revision.operation}
                            label={operationLabel(
                              revision.operation,
                              revision,
                              tr,
                            )}
                            variant="muted"
                          />
                        ) : null}
                      </Div>
                      {isSameMinute && firstChange ? (
                        <Span className="line-clamp-2 w-full whitespace-normal text-xs [overflow-wrap:anywhere]">
                          {t(
                            firstChange.removed
                              ? "history.tookAway"
                              : "history.wrote",
                            { text: firstChange.text },
                          )}
                        </Span>
                      ) : null}
                      <FromTo change={revision} locale={locale} />
                    </Button>
                    {isSelected && inline ? (
                      <Div className="border-t p-3">
                        <VersionDetail
                          key={revision.revisionId}
                          locale={locale}
                          user={user}
                          logger={logger}
                          revisionId={revision.revisionId}
                          isDirty={isDirty}
                        />
                      </Div>
                    ) : null}
                  </Div>
                );
              })
            )}
          </Div>
        )}
      </Div>
    </Div>
  );
}

/** One stored version: what its change did, and what going back would do. */
export function VersionDetail({
  locale,
  user,
  logger,
  revisionId,
  isDirty,
  gone = false,
  first = "restore",
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  revisionId: string;
  isDirty: boolean;
  /** The file is deleted: going back brings it back. */
  gone?: boolean;
  /** What is asked here: what a change did, or what going back to it does. */
  first?: "change" | "restore";
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: tr } = revisionsScopedTranslation.scopedT(locale);
  const [more, setMore] = useState<"change" | "restore" | "content" | null>(
    null,
  );

  const view = useEndpoint(
    viewDefinitions,
    useMemo(
      () => ({
        read: {
          initialState: { revisionId },
          queryOptions: { staleTime: 0, refetchOnWindowFocus: false },
        },
      }),
      [revisionId],
    ),
    logger,
    user,
  );
  const value = view.read?.data;
  const response = view.read?.response;

  if (!value) {
    return (
      <NeedsConnection loaded={false} locale={locale}>
        {response?.success === false ? (
          <LoadFailed endpoint={viewDefinitions.GET} name={t("file.history")} />
        ) : (
          <Div className="flex items-center gap-2 px-3 pb-3 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            {t("history.loading")}
          </Div>
        )}
      </NeedsConnection>
    );
  }

  const date = new Date(value.createdAt).toLocaleString(
    stableIntlLocale(locale),
    { dateStyle: "medium", timeStyle: "short" },
  );
  const change = (
    <Part title={t("history.changeDiff")}>
      <DiffView
        diff={value.changeDiff}
        locale={locale}
        removedLabel={t("history.before")}
        nothing={tr("widget.emptyContent")}
        removedAction={
          value.changeDiff &&
          value.operation !== CortexRevisionOperation.CREATE ? (
            <RestoreVersionButton
              revisionId={revisionId}
              path={value.responsePath}
              // Nothing is replaced: it comes back at once.
              date={gone ? undefined : date}
              beforeChange
              label={
                gone && value.operation === CortexRevisionOperation.DELETE
                  ? tr("widget.restore")
                  : value.isCurrent
                    ? t("history.undoChange")
                    : tr("widget.restoreBefore")
              }
              disabled={isDirty}
            />
          ) : undefined
        }
        addedLabel={t("history.after")}
        emptyLabel={t("history.noDiff")}
        truncatedLabel={t("history.diffTruncated")}
      />
    </Part>
  );
  // The two labels say what is asked: no heading above them.
  const restore = (
    <DiffView
      diff={value.currentDiff}
      locale={locale}
      removedLabel={t("history.now")}
      addedLabel={t("history.restored", { date })}
      nothing={tr("widget.emptyContent")}
      addedAction={
        <RestoreVersionButton
          revisionId={revisionId}
          path={value.responsePath}
          date={date}
          beforeChange={false}
          label={tr("widget.restore")}
          disabled={isDirty}
        />
      }
      emptyLabel={t("history.noDiff")}
      truncatedLabel={t("history.diffTruncated")}
    />
  );
  if (gone && value.operation === CortexRevisionOperation.DELETE) {
    // Its text and the way back are already on show: nothing more to open.
    return change;
  }
  const asksChange = first === "change" || value.isCurrent;
  const other = asksChange ? "restore" : "change";
  return (
    <Div className="flex flex-col gap-6">
      {isDirty ? (
        <Span className="text-xs text-muted-foreground">
          {t("history.unsavedBeforeRestore")}
        </Span>
      ) : null}
      {asksChange ? change : restore}

      <Div className="-ml-2 flex flex-wrap gap-1">
        {value.isCurrent ? null : (
          <MoreButton
            open={more === other}
            onToggle={() => setMore(more === other ? null : other)}
            label={t(
              other === "change" ? "history.changeDiff" : "history.restoreDiff",
            )}
          />
        )}
        <MoreButton
          open={more === "content"}
          onToggle={() => setMore(more === "content" ? null : "content")}
          label={
            more === "content"
              ? tr("widget.hideContent")
              : tr("widget.showContent")
          }
        />
      </Div>
      {more === other ? (other === "change" ? change : restore) : null}
      {more === "content" ? (
        value.content.length > 0 ? (
          <Div className="max-h-80 overflow-auto rounded-md border bg-background p-3">
            <FileText
              path={value.responsePath}
              title=""
              content={value.content}
              locale={locale}
            />
          </Div>
        ) : (
          <Span className="text-xs italic text-muted-foreground">
            {tr("widget.emptyContent")}
          </Span>
        )
      ) : null}
    </Div>
  );
}

/** Opens one more answer below. */
function MoreButton({
  open,
  onToggle,
  label,
}: {
  open: boolean;
  onToggle: () => void;
  label: string;
}): JSX.Element {
  const Arrow = open ? ChevronDown : ChevronRight;
  return (
    <Button
      type="button"
      variant="ghost"
      size="xs"
      aria-expanded={open}
      onClick={onToggle}
      className="gap-1 text-muted-foreground"
    >
      <Arrow className="h-3.5 w-3.5" />
      {label}
    </Button>
  );
}

function Part({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex flex-col gap-1.5">
      <Span className="text-sm font-medium">{title}</Span>
      {children}
    </Div>
  );
}
