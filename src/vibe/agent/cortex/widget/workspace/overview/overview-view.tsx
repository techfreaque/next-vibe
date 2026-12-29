"use client";

import { useFileOpener } from "next-vibe/agent/cortex/_shared/file-opener";
import { readableFileName } from "next-vibe/agent/cortex/_shared/readable-file-name";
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
import { Pencil } from "next-vibe/ui/components/icons/Pencil";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import type { TextareaRefObject } from "next-vibe/ui/components/textarea";
import { H2, H3, P } from "next-vibe/ui/components/typography";
import { getElementById } from "next-vibe/ui/lib/dom";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useIsOnline } from "next-vibe/unified-ui/hooks/online-manager";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, type ReactNode, useEffect, useRef, useState } from "react";

import { EntryIcon } from "../entry/entry-icon";
import { Origin } from "../entry/entry-origin";
import { FileRow } from "../entry/file-row";
import { useCarriedRules } from "../use-carried-rules";
import type { Place } from "../workspace-types";
import { CorrectInPlace, type Correction, NoteField } from "./correct-in-place";
import { DREAM, NightBrief, openQuestions, reportOf } from "./night-details";

/** Who may change a file, as its row says it. */
const GUARD_LABELS = {
  [CortexProtectionMode.NONE]: "enums.protectionMode.none",
  [CortexProtectionMode.CONFIRM]: "enums.protectionMode.confirm",
  [CortexProtectionMode.BLOCK]: "enums.protectionMode.block",
} as const;

/** What a topic without a memory shows instead: one that could stand there. */
const STARTERS = {
  [`${MEMORIES_PREFIX}/identity`]: "start.starters.identity",
  [`${MEMORIES_PREFIX}/expertise`]: "start.starters.expertise",
  [`${MEMORIES_PREFIX}/context`]: "start.starters.context",
  [`${MEMORIES_PREFIX}/life`]: "start.starters.life",
} as const;

const isStarter = (path: string): path is keyof typeof STARTERS =>
  Object.hasOwn(STARTERS, path);

/** The first memory of a topic, not stored yet. */
export interface Starting {
  folder: string;
  name: string;
  text: string;
  saving: boolean;
}

/** Where the keyboard goes on after the memories. */
const MEMORIES_ID = "cortex-overview-memories";
const NIGHT_ID = "cortex-overview-night";
const GUARDED_ID = "cortex-overview-guarded";

/** Requests of the start page never change: one object each. */
export const OVERVIEW = { read: {} };

/**
 * What the assistant knows about the person. Beside it only what the last night
 * brought and what the assistant may not touch.
 */
export function OverviewView({
  titleId,
  locale,
  user,
  logger,
  onOpen,
  onNewFile,
  starting,
  onStarting,
  onSaveStarting,
  onEdit,
  correction,
  corrected,
  onUndoCorrection,
  onRetry,
}: {
  titleId: string;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  onOpen: (place: Place) => void;
  /** Ask for a name and make a file in this folder. */
  onNewFile: (folder: string) => void;
  /** The first memory of a topic, while it is written. */
  starting: Starting | null;
  onStarting: (starting: Starting | null) => void;
  onSaveStarting: () => void;
  /** Correct a note right here. */
  onEdit: (path: string) => void;
  /** The note that is being corrected. */
  correction: Correction | null;
  /** The note that was corrected last. */
  corrected: string | null;
  onUndoCorrection: () => void;
  onRetry: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: dreamT } = cortexTranslation.scopedT(locale);
  const overview = useEndpoint(
    overviewDefinitions,
    OVERVIEW,
    logger,
    user,
  ).read;
  const carried = useCarriedRules(user, logger) ?? [];
  const dream = useEndpoint(dreamDefinitions, DREAM, logger, user).read;
  const opener = useFileOpener();
  const [nightOpen, setNightOpen] = useState(false);
  const [guardedOpen, setGuardedOpen] = useState(false);
  const nameOf = (path: string): string =>
    opener?.nameOf(path) ?? readableFileName(path, locale);
  const lastRun = dream?.data?.last;
  const data = overview?.data;
  const response = overview?.response;
  const connected = useIsOnline();
  const known = data?.topics.reduce((sum, { total }) => sum + total, 0) ?? 0;
  const number = new Intl.NumberFormat(stableIntlLocale(locale));

  // Without waiting for the receipt the sections below it would jump.
  if (!data || (!dream?.response && connected)) {
    return !connected ? (
      <EmptyBlock title={t("start.failed")} message={t("waits")} />
    ) : response?.success === false ? (
      <EmptyBlock
        title={t("start.failed")}
        message={t("search.failedText")}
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

  // The nights have their own place.
  const documents = data.recent.filter(({ path }) => !isRunFile(path));
  // A rule stands at its memory. The ones that are not in view stand below.
  const inView = new Set(
    data.topics.flatMap(({ files }) => files.map(({ path }) => path)),
  );
  const otherRules = carried.filter(({ path }) => !inView.has(path));
  const isCut = new Set(
    carried.filter(({ fits }) => !fits).map(({ path }) => path),
  );
  const openFile = (path: string): void => onOpen({ view: "file", path });
  const report = lastRun && reportOf(lastRun.run);
  const night = report
    ? readableFileName(report, locale)
    : dreamT("dream.receipt.lastRun");
  const questions = lastRun ? openQuestions(lastRun.run) : 0;
  const receipt = lastRun ? (
    <MemoryRunReceipt
      run={lastRun.run}
      text={lastRun.text}
      credits={lastRun.credits}
      canUndo
      framed={false}
    />
  ) : null;
  const guarded =
    data.guarded.length === 0
      ? [<Quiet key="none">{t("start.guardedEmpty")}</Quiet>]
      : data.guarded.map(({ path, isFolder, protectionMode }) => (
          <LineButton
            key={path}
            path={path}
            isFolder={isFolder}
            label={isFolder ? cortexFolderName(path, locale) : nameOf(path)}
            end={
              <Span className="text-foreground">
                {dreamT(GUARD_LABELS[protectionMode])}
              </Span>
            }
            onClick={() => onOpen({ view: isFolder ? "folder" : "file", path })}
          />
        ));
  const isNew = known === 0;
  // The same topics as later, also where their folders are not made yet.
  const topics = isNew
    ? Object.keys(STARTERS).map((path) => ({ path, total: 0, files: [] }))
    : data.topics;

  return (
    <Div className="@container h-full overflow-y-auto">
      <Div className="flex w-full max-w-[76rem] flex-col gap-6 px-4 py-6 sm:px-8">
        {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- the shared Span needs the role to announce saving */}
        <Span role="status" className="sr-only">
          {corrected ? `${t("file.saved")}: ${nameOf(corrected)}` : ""}
        </Span>
        <Div className="flex flex-wrap items-start justify-between gap-3">
          <Div className="flex min-w-0 flex-col gap-1">
            <Div id={titleId} tabIndex={-1} className="outline-none">
              <H2 className="m-0 border-0 p-0 text-2xl font-semibold tracking-tight">
                {t("start.title")}
              </H2>
            </Div>
            <P
              className={cn(
                "m-0 max-w-2xl text-sm text-muted-foreground",
                // On a phone every note has its own "Edit" in view.
                !isNew && "hidden @2xl:block",
              )}
            >
              {isNew
                ? `${t("start.nothingTitle")}. ${t("start.nothingText")}`
                : t("start.lead")}
            </P>
            {isNew ? null : (
              // Else a keyboard passes every memory to get to what stands beside them.
              <Div className="relative -mt-1 hidden @4xl:block">
                {[
                  [MEMORIES_ID, cortexFolderName(MEMORIES_PREFIX, locale)],
                  ...(lastRun ? [[NIGHT_ID, night]] : []),
                  [GUARDED_ID, t("start.guarded")],
                ].map(([id = "", name = ""]) => (
                  <Button
                    key={id}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="sr-only focus:not-sr-only focus:absolute focus:left-0 focus:top-1 focus:z-20 focus:px-3 focus:py-1.5"
                    onClick={() => {
                      const target = getElementById(id);
                      target?.focus();
                      target?.scrollIntoView?.({ block: "nearest" });
                    }}
                  >
                    {t("start.jump", { name })}
                  </Button>
                ))}
              </Div>
            )}
          </Div>
          {isNew ? null : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              // On a phone "New" stands right above.
              className="hidden @2xl:inline-flex"
              disabled={!connected}
              title={connected ? undefined : t("needsConnection")}
              onClick={() => onNewFile(MEMORIES_PREFIX)}
            >
              <Plus className="h-4 w-4" />
              {t("start.add")}
            </Button>
          )}
        </Div>

        {isNew ? null : (
          // One column has no place beside the memories: one line each, so that
          // the first memory is in view too.
          <Div className="flex flex-col divide-y rounded-lg border empty:hidden @4xl:hidden">
            {lastRun ? (
              <CardRow
                label={night}
                outcome={lastRun.text}
                value={
                  questions > 0
                    ? t(
                        questions === 1 ? "start.question" : "start.questions",
                        { count: questions },
                      )
                    : null
                }
                open={report ? undefined : nightOpen}
                onClick={() =>
                  report ? openFile(report) : setNightOpen(!nightOpen)
                }
              >
                {receipt}
              </CardRow>
            ) : null}
            {data.guarded.length > 0 ? (
              <CardRow
                label={t("start.guarded")}
                value={
                  // Unfolded, the names stand right below.
                  guardedOpen
                    ? null
                    : data.guarded
                        .map(({ path, isFolder }) =>
                          isFolder
                            ? cortexFolderName(path, locale)
                            : nameOf(path),
                        )
                        .join(", ")
                }
                open={guardedOpen}
                onClick={() => setGuardedOpen(!guardedOpen)}
              >
                {guarded}
              </CardRow>
            ) : null}
          </Div>
        )}

        <Div
          className={cn(
            "grid grid-cols-1 gap-x-16 gap-y-8",
            "@4xl:grid-cols-[minmax(0,1fr)_21rem]",
          )}
        >
          <Div className="flex min-w-0 flex-col gap-8">
            <Div
              id={MEMORIES_ID}
              tabIndex={-1}
              // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- the shared Div is what the app renders on every platform
              role="region"
              ariaLabel={cortexFolderName(MEMORIES_PREFIX, locale)}
              className={cn("flex flex-col gap-6", REACHED)}
            >
              {topics.map((topic, index) =>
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
                    {topic.total === 0 && isStarter(topic.path) ? (
                      <StarterRow
                        name={t(`${STARTERS[topic.path]}.name`)}
                        text={t("start.example", {
                          text: t(`${STARTERS[topic.path]}.text`),
                        })}
                        // One place to begin.
                        isFirst={isNew && index === 0}
                        locale={locale}
                        onWrite={(name) =>
                          onStarting({
                            folder: topic.path,
                            name,
                            text: "",
                            saving: false,
                          })
                        }
                        starting={
                          starting?.folder === topic.path ? starting : null
                        }
                        onStarting={onStarting}
                        onSave={onSaveStarting}
                      />
                    ) : topic.total === 0 ? (
                      <Quiet>{t("start.topicEmpty")}</Quiet>
                    ) : (
                      topic.files.map((file) => (
                        <FileRow
                          key={file.path}
                          file={file}
                          fits={!isCut.has(file.path)}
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
            {otherRules.length === 0 ? null : (
              <Section title={t("start.rules")}>
                {otherRules.map((rule) => (
                  <LineButton
                    key={rule.path}
                    path={rule.path}
                    label={nameOf(rule.path)}
                    end={rule.fits ? undefined : dreamT("pin.badgeCut")}
                    warn={!rule.fits}
                    onClick={() => openFile(rule.path)}
                  />
                ))}
              </Section>
            )}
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
                      disabled: !connected,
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
            {isNew ? null : (
              <Div className="rounded-lg border @4xl:hidden">
                <CardRow
                  label={t("start.changes")}
                  value={null}
                  onClick={() => onOpen({ view: "changes" })}
                />
              </Div>
            )}
          </Div>

          <Div
            className={cn(
              "min-w-0 flex-col gap-8",
              isNew ? "flex" : "hidden @4xl:flex",
            )}
          >
            {lastRun ? (
              <Section
                id={NIGHT_ID}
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
                    receipt
                  )}
                </Div>
              </Section>
            ) : null}
            {!lastRun ? (
              <Section title={t("start.nightTitle")}>
                <Quiet>{t("start.nightText")}</Quiet>
              </Section>
            ) : null}
            <Section id={GUARDED_ID} title={t("start.guarded")}>
              {guarded}
            </Section>
            {isNew ? null : (
              <Button
                type="button"
                variant="ghost"
                size="unset"
                onClick={() => onOpen({ view: "changes" })}
                className="-mx-2 min-h-9 justify-start gap-2 rounded-md px-2 py-1.5 text-left font-normal"
              >
                <History className="h-4 w-4 shrink-0 text-muted-foreground" />
                <Span className="min-w-0 flex-1">{t("start.changes")}</Span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Button>
            )}
          </Div>
        </Div>
      </Div>
    </Div>
  );
}

/** A memory that could stand here. It is written right in its place. */
function StarterRow({
  name,
  text,
  isFirst,
  locale,
  onWrite,
  starting,
  onStarting,
  onSave,
}: {
  name: string;
  text: string;
  isFirst: boolean;
  locale: CountryLanguage;
  onWrite: (name: string) => void;
  starting: Starting | null;
  onStarting: (starting: Starting | null) => void;
  onSave: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const connected = useIsOnline();
  const field = useRef<TextareaRefObject | null>(null);
  const isOpen = starting !== null;
  useEffect(() => {
    if (isOpen) {
      field.current?.focus();
    }
  }, [isOpen]);
  if (starting) {
    return (
      <Div className="flex max-w-3xl flex-col gap-1.5 py-2">
        <Span className="text-sm font-medium">{name}</Span>
        <Span className="text-sm text-muted-foreground">{text}</Span>
        <NoteField
          fieldRef={field}
          label={`${t("file.text")}: ${name}`}
          text={starting.text}
          onText={(next) => onStarting({ ...starting, text: next })}
          isWritten={starting.text.trim() !== ""}
          saving={starting.saving}
          problem={null}
          onSave={onSave}
          onCancel={() => onStarting(null)}
          locale={locale}
        />
      </Div>
    );
  }
  return (
    <Div className="relative -mx-2 flex max-w-3xl items-start justify-between gap-4 rounded-md px-2 py-2 hover:bg-accent">
      <Div className="flex min-w-0 flex-col gap-0.5">
        <Span className="text-sm font-medium">{name}</Span>
        <Span className="text-sm text-muted-foreground">{text}</Span>
      </Div>
      <Button
        type="button"
        variant={isFirst ? "default" : "outline"}
        size="unset"
        disabled={!connected}
        title={connected ? undefined : t("needsConnection")}
        aria-label={t("start.writeNamed", { name })}
        onClick={() => onWrite(name)}
        // The whole row opens the field.
        className="h-8 shrink-0 gap-1.5 px-2.5 text-xs font-medium after:absolute after:inset-0 after:rounded-md [@media(hover:none)]:h-11 [@media(hover:none)]:px-4"
      >
        <Pencil className="h-3.5 w-3.5" />
        {t("start.write")}
      </Button>
    </Div>
  );
}

/** One line of the card in a single column: it leads on, or folds out. */
function CardRow({
  label,
  value,
  outcome,
  open,
  onClick,
  children,
}: {
  label: string;
  value: string | null;
  /** What it came to, below the line. */
  outcome?: string | null;
  /** Only where it folds out. */
  open?: boolean;
  onClick: () => void;
  children?: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-col">
      <Button
        type="button"
        variant="ghost"
        size="unset"
        aria-expanded={open}
        onClick={onClick}
        className="min-h-11 flex-col items-stretch justify-center gap-0.5 whitespace-normal rounded-lg px-3 py-2 text-left text-sm font-normal"
      >
        <Span className="flex items-center justify-between gap-3">
          <Span className="shrink-0 font-medium">{label}</Span>
          <Span className="flex min-w-0 items-center gap-1">
            <Span className="truncate">{value}</Span>
            {open === undefined ? (
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            ) : (
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                  open && "rotate-180",
                )}
              />
            )}
          </Span>
        </Span>
        {outcome && !open ? (
          <Span className="line-clamp-2 text-muted-foreground [overflow-wrap:anywhere]">
            {outcome}
          </Span>
        ) : null}
      </Button>
      {open ? <Div className="flex flex-col px-3 pb-2">{children}</Div> : null}
    </Div>
  );
}

/** Seen when the keyboard jumped here. */
const REACHED =
  "rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-8 focus-visible:ring-offset-background";

function Section({
  id,
  title,
  hint,
  action,
  children,
}: {
  /** The keyboard can go here. */
  id?: string;
  title: string;
  hint?: ReactNode;
  action?: { label: string; run: () => void; disabled?: boolean };
  children: ReactNode;
}): JSX.Element {
  return (
    <Div
      {...(id
        ? { id, tabIndex: -1, role: "region", ariaLabel: title }
        : undefined)}
      className={cn("flex min-w-0 flex-col gap-1", REACHED)}
    >
      <Div className="flex flex-wrap items-baseline gap-x-3 border-b pb-1.5">
        <H3 className="m-0 text-sm font-semibold tracking-normal">{title}</H3>
        {action ? (
          <Button
            type="button"
            variant="link"
            size="unset"
            disabled={action.disabled}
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
          "shrink-0 text-sm",
          warn ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {end}
      </Span>
    </Button>
  );
}
