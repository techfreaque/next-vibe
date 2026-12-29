"use client";

import { readableFileName } from "next-vibe/agent/cortex/_shared/file-name-link";
import { useFileOpener } from "next-vibe/agent/cortex/_shared/file-opener";
import { PINNED_RULES_TOTAL_CHARS } from "next-vibe/agent/cortex/_shared/pin-note";
import { RelativeDate } from "next-vibe/agent/cortex/_shared/relative-date";
import {
  cortexFolderName,
  DOCUMENTS_PREFIX,
  MEMORIES_PREFIX,
} from "next-vibe/agent/cortex/_shared/roots";
import dreamDefinitions from "next-vibe/agent/cortex/dream/definition";
import { isRunFile } from "next-vibe/agent/cortex/dream/paths";
import { MemoryRunReceipt } from "next-vibe/agent/cortex/dream/receipt";
import { CortexProtectionMode } from "next-vibe/agent/cortex/enum";
import { scopedTranslation as cortexTranslation } from "next-vibe/agent/cortex/i18n";
import overviewDefinitions from "next-vibe/agent/cortex/list/overview/definition";
import { ChangeList } from "next-vibe/agent/cortex/revisions/changes/change-block";
import changesDefinitions from "next-vibe/agent/cortex/revisions/changes/definition";
import { scopedTranslation as revisionsTranslation } from "next-vibe/agent/cortex/revisions/i18n";
import rulesDefinitions from "next-vibe/agent/cortex/rules/definition";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Brain } from "next-vibe/ui/components/icons/Brain";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Pencil } from "next-vibe/ui/components/icons/Pencil";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import { H2, H3, P } from "next-vibe/ui/components/typography";
import { getElementById } from "next-vibe/ui/lib/dom";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useIsOnline } from "next-vibe/unified-ui/hooks/online-manager";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, type ReactNode, useId } from "react";

import { EntryIcon } from "../entry/entry-icon";
import { Origin } from "../entry/entry-origin";
import { FileRow } from "../entry/file-row";
import type { Place } from "../workspace-types";
import { CorrectInPlace, type Correction } from "./correct-in-place";
import { DREAM, NightBrief, openQuestions, reportOf } from "./night-details";

const SHOWN_CHANGES = 3;
/** Who may change a file, each with the files it holds for. */
const GUARDS = [
  {
    mode: CortexProtectionMode.BLOCK,
    label: "enums.protectionMode.block",
  },
  {
    mode: CortexProtectionMode.CONFIRM,
    label: "enums.protectionMode.confirm",
  },
] as const;
/** Where the assistant notes how the person wants to be answered. */
const PREFERENCES = `${MEMORIES_PREFIX}/context/preferences.md`;

/** Requests of the start page never change: one object each. */
export const OVERVIEW = { read: {} };
const RULES = { read: { initialState: {} } };
// Several edits of one file are one entry: more than are shown.
const CHANGES = { read: { initialState: { limit: SHOWN_CHANGES * 4 } } };

/**
 * What the assistant knows about the person, what it follows, what it may not
 * touch and what it changed lately.
 */
export function OverviewView({
  locale,
  user,
  logger,
  onOpen,
  onNewFile,
  onEdit,
  correction,
  corrected,
  onUndoCorrection,
  onFirstRule,
  onRetry,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  onOpen: (place: Place) => void;
  /** Ask for a name and make a file in this folder. */
  onNewFile: (folder: string) => void;
  /** Correct a note right here. */
  onEdit: (path: string) => void;
  /** The note that is being corrected. */
  correction: Correction | null;
  /** The note that was corrected last. */
  corrected: string | null;
  onUndoCorrection: () => void;
  /** Make this file a rule for every chat, and write it. */
  onFirstRule: (path: string) => void;
  onRetry: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: dreamT } = cortexTranslation.scopedT(locale);
  const sections = useId();
  const { t: tr } = revisionsTranslation.scopedT(locale);
  const overview = useEndpoint(
    overviewDefinitions,
    OVERVIEW,
    logger,
    user,
  ).read;
  const rules = useEndpoint(rulesDefinitions, RULES, logger, user).read;
  const changes = useEndpoint(changesDefinitions, CHANGES, logger, user).read;
  const dream = useEndpoint(dreamDefinitions, DREAM, logger, user).read;
  const opener = useFileOpener();
  const nameOf = (path: string): string =>
    opener?.nameOf(path) ?? readableFileName(path, locale);
  const lastRun = dream?.data?.last;
  const data = overview?.data;
  const response = overview?.response;
  const connected = useIsOnline();
  const known = data?.topics.reduce((sum, { total }) => sum + total, 0) ?? 0;
  const number = new Intl.NumberFormat(stableIntlLocale(locale));

  // Without waiting for the receipt the sections below it would jump.
  if (!data || !dream?.response) {
    return response?.success === false || !connected ? (
      <EmptyBlock
        title={t("start.failed")}
        message={t(connected ? "search.failedText" : "search.noConnection")}
        action={{ label: t("folder.retry"), onClick: onRetry }}
      />
    ) : (
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- the shared Div needs the role to announce loading
      <Div role="status" className="@container h-full overflow-hidden">
        <Span className="sr-only">{t("start.loading")}</Span>
        <Div className="flex w-full flex-col gap-4 px-4 py-6 sm:px-8">
          <Skeleton className="h-8 w-72" />
          <Div className="grid gap-4 @4xl:grid-cols-2">
            {[0, 1, 2, 3].map((section) => (
              <Div key={section} className="flex flex-col gap-3 py-3">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </Div>
            ))}
          </Div>
        </Div>
      </Div>
    );
  }

  // The receipt already tells what the last night changed.
  const latest = changes?.data?.changes.filter(
    ({ changeId }) => changeId !== lastRun?.run.changeId,
  );
  // The nights have their own place.
  const documents = data.recent.filter(({ path }) => !isRunFile(path));
  const carried = rules?.data?.rules ?? [];
  const carriedChars = carried.reduce((sum, { chars }) => sum + chars, 0);
  const openFile = (path: string): void => onOpen({ view: "file", path });
  const report = lastRun && reportOf(lastRun.run);
  const night = report
    ? readableFileName(report, locale)
    : dreamT("dream.receipt.lastRun");
  const questions = lastRun ? openQuestions(lastRun.run) : 0;
  /** Empty sections would hide the one thing to do first. */
  const isNew = known === 0;

  return (
    <Div className="@container h-full overflow-y-auto">
      <Div className="flex w-full max-w-[100rem] flex-col gap-6 px-4 py-6 sm:px-8">
        <Div className="flex flex-wrap items-start justify-between gap-3">
          <Div className="flex min-w-0 flex-col gap-1">
            <H2 className="m-0 border-0 p-0 text-2xl font-semibold tracking-tight">
              {t("start.title")}
            </H2>
            {isNew ? null : (
              <P className="m-0 max-w-2xl text-sm text-muted-foreground">
                {t("start.lead")}
              </P>
            )}
          </Div>
          {isNew ? null : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              // On a phone "New" stands right above.
              className="hidden @2xl:inline-flex"
              onClick={() => onNewFile(MEMORIES_PREFIX)}
            >
              <Plus className="h-4 w-4" />
              {t("start.add")}
            </Button>
          )}
        </Div>

        {isNew ? null : (
          // In one column the way to what stands further down.
          <Div className="-mt-3 flex flex-wrap gap-2 @4xl:hidden">
            {lastRun ? (
              <Button
                type="button"
                variant="outline"
                size="unset"
                onClick={() => goToSection(`${sections}night`)}
                className="min-h-11 w-full justify-between gap-3 px-3 py-2 text-left text-sm font-medium"
              >
                <Span className="min-w-0">{night}</Span>
                <Span className="flex shrink-0 items-center gap-1 font-normal text-muted-foreground">
                  {questions > 0
                    ? t(
                        questions === 1 ? "start.question" : "start.questions",
                        {
                          count: questions,
                        },
                      )
                    : null}
                  <ChevronDown className="h-4 w-4" />
                </Span>
              </Button>
            ) : null}
            <Jump
              section={`${sections}rules`}
              label={t("start.rules")}
              count={number.format(carried.length)}
            />
            <Jump
              section={`${sections}guarded`}
              label={t("start.guardedShort")}
              count={number.format(data.guarded.length)}
            />
          </Div>
        )}

        <Div className="grid grid-cols-1 gap-x-12 gap-y-8 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Div className="flex min-w-0 flex-col gap-8">
            {isNew ? (
              <Div className="rounded-lg border">
                <EmptyBlock
                  icon={<Brain className="h-8 w-8" />}
                  title={t("start.nothingTitle")}
                  message={t("start.nothingText")}
                  action={{
                    label: t("start.add"),
                    onClick: () => onNewFile(MEMORIES_PREFIX),
                  }}
                  className="pb-2"
                />
                <P className="m-0 px-6 pb-8 text-center text-xs text-muted-foreground">
                  {t("start.nothingLater")}
                </P>
              </Div>
            ) : (
              <Div className="flex flex-col gap-6">
                {data.topics.map((topic) =>
                  topic.total === 0 && topic.path === MEMORIES_PREFIX ? null : (
                    <Section
                      key={topic.path}
                      title={
                        topic.path === MEMORIES_PREFIX
                          ? t("start.more")
                          : cortexFolderName(topic.path, locale)
                      }
                      action={
                        topic.total > topic.files.length
                          ? {
                              label: t("start.all", {
                                count: number.format(topic.total),
                              }),
                              run: () =>
                                onOpen({ view: "folder", path: topic.path }),
                            }
                          : undefined
                      }
                    >
                      {topic.total === 0 ? (
                        <Quiet>{t("start.topicEmpty")}</Quiet>
                      ) : (
                        topic.files.map((file) => (
                          <FileRow
                            key={file.path}
                            file={file}
                            locale={locale}
                            onOpen={openFile}
                            onEdit={onEdit}
                            onUndo={
                              corrected === file.path
                                ? onUndoCorrection
                                : undefined
                            }
                            editor={
                              correction?.file.path === file.path ? (
                                <CorrectInPlace
                                  correction={correction}
                                  name={
                                    file.title ??
                                    readableFileName(file.path, locale)
                                  }
                                  locale={locale}
                                  user={user}
                                  logger={logger}
                                />
                              ) : undefined
                            }
                          />
                        ))
                      )}
                    </Section>
                  ),
                )}
              </Div>
            )}
            {isNew && data.documents === 0 ? null : (
              <Section
                title={t("start.documents")}
                action={
                  data.documents > 0
                    ? {
                        label: t("start.all", {
                          count: number.format(data.documents),
                        }),
                        run: () =>
                          onOpen({ view: "folder", path: DOCUMENTS_PREFIX }),
                      }
                    : {
                        label: t("create.file"),
                        run: () => onNewFile(DOCUMENTS_PREFIX),
                      }
                }
              >
                {documents.length === 0 ? (
                  <Quiet>{t("start.documentsEmpty")}</Quiet>
                ) : (
                  documents.map((file) => (
                    <LineButton
                      key={file.path}
                      path={file.path}
                      label={file.title ?? readableFileName(file.path, locale)}
                      end={
                        <Origin
                          lastChange={undefined}
                          updatedAt={file.updatedAt}
                          locale={locale}
                        />
                      }
                      onClick={() => openFile(file.path)}
                    />
                  ))
                )}
              </Section>
            )}
          </Div>

          <Div className="flex min-w-0 flex-col gap-8">
            {lastRun ? (
              <Section
                id={`${sections}night`}
                title={night}
                action={
                  report
                    ? { label: t("start.report"), run: () => openFile(report) }
                    : undefined
                }
                hint={
                  lastRun.at ? (
                    <RelativeDate at={lastRun.at} locale={locale} />
                  ) : undefined
                }
              >
                <Div className="pt-2">
                  {report ? (
                    <NightBrief
                      last={lastRun}
                      locale={locale}
                      onOpenReport={() => openFile(report)}
                    />
                  ) : (
                    <MemoryRunReceipt
                      run={lastRun.run}
                      text={lastRun.text}
                      credits={lastRun.credits}
                      canUndo
                      framed={false}
                    />
                  )}
                </Div>
              </Section>
            ) : null}
            {isNew &&
            carried.length === 0 &&
            data.guarded.length === 0 ? null : (
              <Section title={t("start.control")}>
                <Group
                  id={`${sections}rules`}
                  title={t("start.rules")}
                  hint={
                    carried.length > 0
                      ? t("start.rulesSize", {
                          chars: number.format(carriedChars),
                          limit: number.format(PINNED_RULES_TOTAL_CHARS),
                        })
                      : undefined
                  }
                >
                  {carried.length === 0 ? (
                    <>
                      <Quiet>{t("start.rulesEmpty")}</Quiet>
                      {data.paths.some(({ path }) => path === PREFERENCES) ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="mt-1 self-start"
                          onClick={() => onFirstRule(PREFERENCES)}
                        >
                          <Pencil className="h-4 w-4" />
                          {t("start.firstRule")}
                        </Button>
                      ) : null}
                    </>
                  ) : (
                    carried.map((rule) => (
                      <LineButton
                        key={rule.path}
                        path={rule.path}
                        label={nameOf(rule.path)}
                        end={
                          rule.fits
                            ? t("start.chars", {
                                chars: number.format(rule.chars),
                              })
                            : t("start.cut")
                        }
                        warn={!rule.fits}
                        onClick={() => openFile(rule.path)}
                      />
                    ))
                  )}
                </Group>
                <Div
                  id={`${sections}guarded`}
                  className="flex scroll-mt-4 flex-col"
                >
                  {data.guarded.length === 0 ? (
                    <Quiet>{t("start.guardedEmpty")}</Quiet>
                  ) : (
                    GUARDS.map(({ mode, label }) => {
                      const entries = data.guarded.filter(
                        ({ protectionMode }) => protectionMode === mode,
                      );
                      return entries.length === 0 ? null : (
                        <Group key={mode} title={dreamT(label)}>
                          {entries.map(({ path, isFolder }) => (
                            <LineButton
                              key={path}
                              path={path}
                              isFolder={isFolder}
                              label={
                                isFolder
                                  ? cortexFolderName(path, locale)
                                  : nameOf(path)
                              }
                              onClick={() =>
                                onOpen({
                                  view: isFolder ? "folder" : "file",
                                  path,
                                })
                              }
                            />
                          ))}
                        </Group>
                      );
                    })
                  )}
                </Div>
              </Section>
            )}

            {isNew && latest?.length === 0 ? null : (
              <Section
                title={t("start.changes")}
                action={
                  (changes?.data?.changes.length ?? 0) > 0
                    ? {
                        label: t("start.allChanges"),
                        run: () => onOpen({ view: "changes" }),
                      }
                    : undefined
                }
              >
                {latest?.length === 0 ? (
                  <Quiet>{tr("widget.noChangesMessage")}</Quiet>
                ) : (
                  <ChangeList changes={latest ?? []} limit={SHOWN_CHANGES} />
                )}
              </Section>
            )}
          </Div>
        </Div>
      </Div>
    </Div>
  );
}

function goToSection(id: string): void {
  getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** How much there is further down. A click goes to it. */
function Jump({
  section,
  label,
  count,
}: {
  section: string;
  label: string;
  count?: string;
}): JSX.Element {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => goToSection(section)}
      className="h-9 gap-1.5 rounded-full px-3 text-xs font-normal"
    >
      {label}
      {count === undefined ? null : (
        <Span className="font-semibold tabular-nums">{count}</Span>
      )}
    </Button>
  );
}

function Section({
  id,
  title,
  hint,
  action,
  children,
}: {
  id?: string;
  title: string;
  hint?: ReactNode;
  action?: { label: string; run: () => void };
  children: ReactNode;
}): JSX.Element {
  return (
    <Div id={id} className="flex min-w-0 scroll-mt-4 flex-col gap-1">
      <Div className="flex flex-wrap items-baseline gap-x-3 border-b pb-1.5">
        <H3 className="m-0 text-sm font-semibold tracking-normal">{title}</H3>
        {action ? (
          <Button
            type="button"
            variant="link"
            size="unset"
            onClick={action.run}
            // Easier to hit with a finger than the line of text is high.
            className="relative text-xs after:absolute after:-inset-x-2 after:-inset-y-3"
          >
            {action.label}
          </Button>
        ) : hint ? (
          <Span className="text-xs text-muted-foreground">{hint}</Span>
        ) : null}
      </Div>
      <Div className="flex flex-col">{children}</Div>
    </Div>
  );
}

/** Part of a section: what holds, and for which files. */
function Group({
  id,
  title,
  hint,
  children,
}: {
  id?: string;
  title: string;
  hint?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div id={id} className="flex scroll-mt-4 flex-col pt-2">
      <Div className="flex flex-wrap items-baseline justify-between gap-x-3 text-xs text-muted-foreground">
        <Span className="font-medium">{title}</Span>
        {hint ? <Span>{hint}</Span> : null}
      </Div>
      {children}
    </Div>
  );
}

function Quiet({ children }: { children: ReactNode }): JSX.Element {
  return <P className="m-0 py-1.5 text-sm text-muted-foreground">{children}</P>;
}

function LineButton({
  path,
  isFolder = false,
  label,
  end,
  warn = false,
  onClick,
}: {
  path: string;
  isFolder?: boolean;
  label: string;
  end?: ReactNode;
  warn?: boolean;
  onClick: () => void;
}): JSX.Element {
  return (
    <Button
      type="button"
      variant="ghost"
      size="unset"
      title={label}
      onClick={onClick}
      className="-mx-2 min-h-9 justify-start gap-2 rounded-md px-2 py-1.5 text-left font-normal"
    >
      <EntryIcon path={path} isFolder={isFolder} />
      <Span className="min-w-0 flex-1 truncate">{label}</Span>
      <Span
        className={cn(
          "shrink-0 text-xs",
          warn ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {end}
      </Span>
    </Button>
  );
}
