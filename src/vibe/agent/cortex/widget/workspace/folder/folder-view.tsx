"use client";

import { formatBytes } from "next-vibe/agent/cortex/_shared/format-bytes";
import { CortexProtectionControl } from "next-vibe/agent/cortex/_shared/protection-toggle";
import { readableFileName } from "next-vibe/agent/cortex/_shared/readable-file-name";
import {
  cortexFolderName,
  cortexRootOf,
  cortexRootPurpose,
  isOwnCortexPath,
} from "next-vibe/agent/cortex/_shared/roots";
import { scopedTranslation as listTranslation } from "next-vibe/agent/cortex/list/i18n";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import {
  Div,
  type DivDragEvent,
  type DivKeyboardEvent,
} from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ArrowDown } from "next-vibe/ui/components/icons/ArrowDown";
import { ArrowUp } from "next-vibe/ui/components/icons/ArrowUp";
import { ChevronsUpDown } from "next-vibe/ui/components/icons/ChevronsUpDown";
import { FilePlus } from "next-vibe/ui/components/icons/FilePlus";
import { FolderInput } from "next-vibe/ui/components/icons/FolderInput";
import { Lock } from "next-vibe/ui/components/icons/Lock";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { Upload } from "next-vibe/ui/components/icons/Upload";
import { X } from "next-vibe/ui/components/icons/X";
import { Input } from "next-vibe/ui/components/input";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import { H3, P } from "next-vibe/ui/components/typography";
import { getElementById } from "next-vibe/ui/lib/dom";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useIsOnline } from "next-vibe/unified-ui/hooks/online-manager";
import { type JSX, useId, useMemo, useState } from "react";

import { Breadcrumbs } from "../breadcrumbs";
import { EntryBadges } from "../entry/entry-badges";
import { EntryIcon } from "../entry/entry-icon";
import { type EntryAction, EntryMenu } from "../entry/entry-menu";
import { bothEnds, entryName } from "../entry/entry-name";
import { Origin } from "../entry/entry-origin";
import { FileRow } from "../entry/file-row";
import { PlaceTitle } from "../place-title";
import { VirtualRows } from "../virtual-rows";
import {
  type CortexEntry,
  type FolderState,
  isDirEntry,
  sortEntries,
  type Sorting,
  type SortKey,
} from "../workspace-types";
import { FilePreview } from "./file-preview";

const ROW_HEIGHT = 56;
/** A folder is as new as the newest file in it. */
function writtenAt(entry: CortexEntry): CortexEntry["updatedAt"] {
  return isDirEntry(entry) ? entry.inside?.updatedAt : entry.updatedAt;
}

/** Room for a long name on two lines. */
const PHONE_ROW_HEIGHT = 72;
/** They fill up on their own; skills, favorites and tasks are made. */
const FILLED_BY_CHATS: ReadonlySet<string> = new Set([
  "/threads",
  "/uploads",
  "/gens",
  "/searches",
]);
/** So many files are read side by side with their list. */
const READ_AT_ONCE = 6;
/** From here on a filter box helps more than it takes room. */
const FILTER_FROM = 12;

const SORT_LABELS = {
  name: "sort.name",
  date: "sort.date",
  size: "sort.size",
} as const satisfies Record<SortKey, string>;

export function FolderView({
  path,
  titleId,
  state,
  names,
  narrow,
  phone,
  sorting,
  locale,
  user,
  logger,
  onSort,
  onOpenEntry,
  onOpenFile,
  onOpenFolder,
  onAction,
  onMoveMany,
  onDeleteMany,
  onDragPaths,
  onDropPaths,
  onDropFiles,
  onRetry,
  onNewFile,
  onUpload,
}: {
  path: string;
  titleId: string;
  state: FolderState | undefined;
  names: ReadonlyMap<string, string>;
  /** No room for columns. */
  narrow: boolean;
  phone: boolean;
  sorting: Sorting;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  onSort: (sorting: Sorting) => void;
  onOpenEntry: (entry: CortexEntry) => void;
  onOpenFile: (path: string) => void;
  onOpenFolder: (folder: string) => void;
  onAction: (action: EntryAction, entry: CortexEntry) => void;
  onMoveMany: (entries: CortexEntry[]) => void;
  onDeleteMany: (entries: CortexEntry[]) => void;
  onDragPaths: (entries: CortexEntry[]) => void;
  onDropPaths: (folder: string) => void;
  onDropFiles: (folder: string, files: File[]) => void;
  onRetry: () => void;
  onNewFile: () => void;
  onUpload: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: listT } = listTranslation.scopedT(locale);
  const connected = useIsOnline();
  const gridId = useId();
  const [filter, setFilter] = useState("");
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [focused, setFocused] = useState<number | null>(null);
  /** The file the pointer was on last. */
  const [pointed, setPointed] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);

  const all = state?.status === "ready" ? state.entries : null;
  const entries = useMemo(() => {
    const wanted = filter.trim().toLocaleLowerCase(locale);
    const shown = (all ?? []).filter(
      (entry) =>
        wanted === "" ||
        entryName(entry, locale).toLocaleLowerCase(locale).includes(wanted),
    );
    return sortEntries(
      shown,
      sorting,
      (entry) => entryName(entry, locale),
      locale,
    );
  }, [all, filter, sorting, locale]);
  const chosen = entries.filter(({ entryPath }) => picked.has(entryPath));
  const rowHeight = phone ? PHONE_ROW_HEIGHT : ROW_HEIGHT;
  const own = isOwnCortexPath(path);
  const purpose = cortexRootPurpose(path, locale);
  // Beside a list that shows the same files it would say everything twice.
  const recent =
    state?.status === "ready" && all?.some(isDirEntry)
      ? (state.recent ?? [])
      : [];
  // Beside a list of files stands what they say: all of a few, one of many.
  const inFiles = entries.filter((entry) => !isDirEntry(entry));
  const shortList = inFiles.length <= READ_AT_ONCE;
  const pickedFiles = chosen.filter((entry) => !isDirEntry(entry));
  const previewed = shortList
    ? pickedFiles.length > 0
      ? pickedFiles
      : inFiles
    : [inFiles.find(({ entryPath }) => entryPath === pointed) ?? inFiles[0]];
  /** What is in a folder, or how a file begins. */
  const says = ({ inside, excerpt }: CortexEntry): string | undefined =>
    inside
      ? `${t(inside.files === 1 ? "folder.countOne" : "folder.count", {
          count: inside.files,
        })}: ${inside.newest
          .map((file) => file.title ?? readableFileName(file.path, locale))
          .join(", ")}`
      : excerpt;

  const pick = (entry: CortexEntry): void =>
    setPicked((before) => {
      const next = new Set(before);
      if (!next.delete(entry.entryPath)) {
        next.add(entry.entryPath);
      }
      return next;
    });
  const focusRow = (index: number): void => {
    const next = Math.max(0, Math.min(entries.length - 1, index));
    setFocused(next);
    setPointed(entries[next]?.entryPath ?? null);
    requestAnimationFrame(() => getElementById(`${gridId}${next}`)?.focus());
  };
  const onKeyDown = (
    event: DivKeyboardEvent,
    entry: CortexEntry,
    index: number,
  ): void => {
    const act: Partial<Record<string, () => void>> = {
      ArrowDown: () => focusRow(index + 1),
      ArrowUp: () => focusRow(index - 1),
      PageDown: () => focusRow(index + 10),
      PageUp: () => focusRow(index - 10),
      Home: () => focusRow(0),
      End: () => focusRow(entries.length - 1),
      Enter: () => onOpenEntry(entry),
      Escape: () => setPicked(new Set()),
      ...(own && {
        " ": () => pick(entry),
        F2: () => onAction("rename", entry),
        Delete: () => onDeleteMany(chosen.length > 0 ? chosen : [entry]),
      }),
    };
    if (own && (event.ctrlKey || event.metaKey) && event.key === "a") {
      event.preventDefault();
      setPicked(new Set(entries.map(({ entryPath }) => entryPath)));
      return;
    }
    // Keys inside the row's buttons are theirs.
    if (event.target !== event.currentTarget) {
      return;
    }
    const run = act[event.key];
    if (run) {
      event.preventDefault();
      event.stopPropagation();
      run();
    }
  };
  const drop = (event: DivDragEvent, folder: string): void => {
    event.preventDefault();
    event.stopPropagation();
    setDropTarget(null);
    const files = [...event.dataTransfer.files];
    if (files.length > 0) {
      onDropFiles(folder, files);
    } else if (folder !== path) {
      onDropPaths(folder);
    }
  };

  const header = (
    <Div className="flex w-full max-w-5xl shrink-0 flex-col gap-3 border-b px-4 pb-3 pt-4 sm:px-8 sm:pt-6">
      <Div className="flex min-w-0 flex-col gap-1">
        {phone ? null : (
          <Breadcrumbs
            path={path.slice(0, path.lastIndexOf("/"))}
            locale={locale}
            names={names}
            onOpen={onOpenFolder}
          />
        )}
        <Div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <PlaceTitle id={titleId}>
            {cortexFolderName(path, locale, names.get(path))}
          </PlaceTitle>
          {state?.status === "ready" && own ? (
            <Div className={cn(!narrow && "ml-auto")}>
              <CortexProtectionControl
                key={path}
                path={path}
                initialMode={state.protectionMode}
                locale={locale}
                user={user}
                logger={logger}
              />
            </Div>
          ) : null}
          {state?.status === "ready" && !own ? (
            <Span
              className="flex items-center gap-1 text-xs text-muted-foreground"
              title={t("file.readOnlyHint")}
            >
              <Lock className="h-3 w-3" />
              {t("file.readOnly")}
            </Span>
          ) : null}
        </Div>
        {purpose ? (
          <P className="m-0 max-w-2xl text-sm text-muted-foreground">
            {purpose}
          </P>
        ) : null}
      </Div>
      {all && all.length > 0 ? (
        <Div className="flex min-h-9 flex-wrap items-center gap-2">
          {chosen.length > 0 ? (
            <>
              <Span className="text-sm font-medium">
                {t("bulk.picked", { count: chosen.length })}
              </Span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onMoveMany(chosen)}
              >
                <FolderInput className="h-4 w-4" />
                {t("actions.move")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onDeleteMany(chosen)}
              >
                <Trash2 className="h-4 w-4" />
                {t("actions.delete")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setPicked(new Set())}
              >
                <X className="h-4 w-4" />
                {t("bulk.none")}
              </Button>
            </>
          ) : (
            <>
              <Span className="text-sm text-muted-foreground">
                {t(all.length === 1 ? "folder.countOne" : "folder.count", {
                  count: all.length,
                })}
                {state?.status === "ready" && state.complete === false
                  ? `. ${listT("get.response.complete.partial")}`
                  : ""}
              </Span>
              <Div className="ml-auto flex items-center gap-2">
                {all.length >= FILTER_FROM ? (
                  <Input
                    type="text"
                    value={filter}
                    onChangeText={setFilter}
                    placeholder={t("folder.filter")}
                    aria-label={t("folder.filter")}
                    className={cn("h-9", narrow ? "w-36" : "w-56")}
                  />
                ) : null}
                <SortMenu sorting={sorting} locale={locale} onSort={onSort} />
              </Div>
            </>
          )}
        </Div>
      ) : null}
    </Div>
  );

  if (!all) {
    return (
      <Div className="flex h-full min-h-0 flex-col">
        {header}
        {state?.status === "error" && state.offline && !connected ? (
          <EmptyBlock
            title={t("folder.failedNamed", {
              name: cortexFolderName(path, locale),
            })}
            message={t("waits")}
          />
        ) : state?.status === "error" ? (
          <EmptyBlock
            title={t(state.offline ? "search.noConnection" : "folder.failed")}
            message={state.offline ? undefined : state.message}
            action={{ label: t("folder.retry"), onClick: onRetry }}
          />
        ) : (
          <Div className="flex flex-col gap-3 px-4 sm:px-8">
            {[0, 1, 2, 3, 4].map((row) => (
              <Div key={row} className="flex items-center gap-3 py-2">
                <Skeleton className="h-4 w-4 shrink-0" />
                <Skeleton className="h-3 w-full max-w-64" />
              </Div>
            ))}
          </Div>
        )}
      </Div>
    );
  }

  return (
    <Div
      className={cn(
        "@container flex h-full min-h-0 flex-col",
        dropTarget === path && "bg-accent/40",
      )}
      onDragOver={(event) => {
        if (own && event.dataTransfer.types.includes("Files")) {
          event.preventDefault();
          setDropTarget(path);
        }
      }}
      onDragLeave={() => setDropTarget(null)}
      onDrop={(event) => {
        if (own) {
          drop(event, path);
        }
      }}
    >
      {entries.length === 0 ? (
        <>
          {header}
          <EmptyBlock
            icon={<EntryIcon path={path} isFolder className="h-8 w-8" />}
            title={filter ? t("folder.noMatch") : t("folder.empty")}
            message={
              filter
                ? undefined
                : own
                  ? t("folder.emptyOwn")
                  : FILLED_BY_CHATS.has(cortexRootOf(path) ?? "")
                    ? t("folder.emptyBuilt")
                    : undefined
            }
            action={
              own && !filter
                ? { label: t("create.file"), onClick: onNewFile }
                : undefined
            }
            secondaryAction={
              own && !filter
                ? { label: t("create.upload"), onClick: onUpload }
                : undefined
            }
          />
        </>
      ) : (
        <>
          <Div className="flex min-h-0 flex-1">
            <Div className="flex min-h-0 min-w-0 max-w-5xl flex-[3] flex-col">
              {header}
              <VirtualRows
                count={entries.length}
                rowHeight={rowHeight}
                active={focused}
                after={
                  own && filter === "" && entries.length <= READ_AT_ONCE ? (
                    <Div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-6 sm:px-8">
                      {/* Nobody drags files onto a phone. */}
                      {phone ? null : (
                        <P className="m-0 text-sm text-muted-foreground">
                          {t("folder.emptyOwn")}
                        </P>
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onNewFile}
                      >
                        <FilePlus className="h-4 w-4" />
                        {t("create.file")}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onUpload}
                      >
                        <Upload className="h-4 w-4" />
                        {t("create.upload")}
                      </Button>
                    </Div>
                  ) : null
                }
                renderRow={(index) => {
                  const entry = entries[index];
                  if (!entry) {
                    return null;
                  }
                  const isFolder = isDirEntry(entry);
                  const name = entryName(entry, locale);
                  const isPicked = picked.has(entry.entryPath);
                  return (
                    <Div
                      key={entry.entryPath}
                      role="presentation"
                      style={{ height: rowHeight }}
                    >
                      <Div
                        id={`${gridId}${index}`}
                        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a row of a file list holds buttons, an option tag cannot
                        role="option"
                        ariaLabel={name}
                        aria-selected={isPicked}
                        tabIndex={index === (focused ?? 0) ? 0 : -1}
                        draggable={own}
                        onDragStart={(event) => {
                          event.dataTransfer.effectAllowed = "move";
                          event.dataTransfer.setData(
                            "text/plain",
                            entry.entryPath,
                          );
                          onDragPaths(isPicked ? chosen : [entry]);
                        }}
                        onDragOver={(event) => {
                          if (own && isFolder) {
                            event.preventDefault();
                            event.stopPropagation();
                            setDropTarget(entry.entryPath);
                          }
                        }}
                        onDrop={(event) => {
                          if (own && isFolder) {
                            drop(event, entry.entryPath);
                          }
                        }}
                        onMouseEnter={() => setPointed(entry.entryPath)}
                        onClick={() => {
                          setFocused(index);
                          onOpenEntry(entry);
                        }}
                        onKeyDown={(event) => onKeyDown(event, entry, index)}
                        className={cn(
                          "group flex h-full max-w-5xl cursor-pointer items-center gap-3 border-b border-border/50 px-4 text-sm outline-none focus-visible:bg-accent/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-8",
                          isPicked ? "bg-accent/60" : "hover:bg-accent/40",
                          dropTarget === entry.entryPath &&
                            "ring-2 ring-inset ring-primary",
                        )}
                      >
                        {own ? (
                          <Div
                            role="presentation"
                            // Wide and high enough to be hit without aiming.
                            className="-ml-4 -mr-3 flex h-full shrink-0 items-center px-4"
                            onClick={(event) => {
                              event.stopPropagation();
                              pick(entry);
                            }}
                          >
                            <Checkbox
                              checked={isPicked}
                              aria-label={t("bulk.pick", { name })}
                              className={cn(
                                !isPicked && "border-muted-foreground/50",
                              )}
                            />
                          </Div>
                        ) : null}
                        <EntryIcon
                          path={entry.entryPath}
                          isFolder={isFolder}
                          className="h-5 w-5"
                        />
                        <Div className="flex min-w-0 flex-1 flex-col">
                          <Div className="flex min-w-0 items-center gap-2">
                            <Span
                              className={cn(
                                "font-medium",
                                phone
                                  ? "line-clamp-2 leading-tight [overflow-wrap:anywhere]"
                                  : "truncate",
                              )}
                            >
                              {phone ? bothEnds(name) : name}
                            </Span>
                            <EntryBadges
                              pinned={entry.pinned}
                              fits={entry.pinFits !== false}
                              protectionMode={entry.protectionMode}
                              locale={locale}
                            />
                          </Div>
                          {narrow ? (
                            <Origin
                              lastChange={entry.lastChange}
                              updatedAt={writtenAt(entry)}
                              locale={locale}
                              className="truncate text-xs text-muted-foreground"
                            />
                          ) : null}
                          {says(entry) && !(narrow && !entry.inside) ? (
                            <Span className="truncate text-xs text-muted-foreground">
                              {says(entry)}
                            </Span>
                          ) : null}
                        </Div>
                        {narrow ? null : (
                          <>
                            <Origin
                              lastChange={entry.lastChange}
                              updatedAt={writtenAt(entry)}
                              locale={locale}
                              className="max-w-52 shrink-0 truncate text-right text-xs text-muted-foreground"
                            />
                            {sorting.key === "size" ? (
                              <Span className="w-16 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                                {isFolder || !entry.size
                                  ? ""
                                  : formatBytes(entry.size)}
                              </Span>
                            ) : null}
                          </>
                        )}
                        <Div
                          role="presentation"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <EntryMenu
                            entry={entry}
                            name={name}
                            locale={locale}
                            canPick
                            onAction={(action, target) =>
                              action === "pick"
                                ? pick(target)
                                : onAction(action, target)
                            }
                          />
                        </Div>
                      </Div>
                    </Div>
                  );
                }}
              />
            </Div>
            {recent.length > 0 ? (
              <Div className="hidden w-80 shrink-0 flex-col gap-1 overflow-y-auto px-8 py-6 @6xl:flex">
                <H3 className="m-0 border-b pb-1.5 text-sm font-semibold tracking-normal">
                  {t("folder.recent")}
                </H3>
                {recent.map((file) => (
                  <FileRow
                    key={file.path}
                    file={file}
                    locale={locale}
                    onOpen={onOpenFile}
                  />
                ))}
              </Div>
            ) : previewed.length > 0 ? (
              <Div
                className={cn(
                  "hidden min-w-0 flex-col overflow-y-auto border-l px-6 py-6 @5xl:flex",
                  // Many files: their names need the room.
                  shortList ? "flex-[2]" : "w-80 shrink-0",
                )}
              >
                <Div className="flex max-w-2xl flex-col gap-10">
                  {previewed.map((entry, index) => (
                    <FilePreview
                      // One of many takes the place of the one before.
                      key={shortList ? entry.entryPath : index}
                      path={entry.entryPath}
                      name={entryName(entry, locale)}
                      short={previewed.length > 1}
                      locale={locale}
                      user={user}
                      logger={logger}
                      onOpen={() => onOpenEntry(entry)}
                    />
                  ))}
                </Div>
              </Div>
            ) : null}
          </Div>
        </>
      )}
    </Div>
  );
}

function SortMenu({
  sorting,
  locale,
  onSort,
}: {
  sorting: Sorting;
  locale: CountryLanguage;
  onSort: (sorting: Sorting) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const Direction = sorting.descending ? ArrowDown : ArrowUp;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={t("sort.by", { column: t(SORT_LABELS[sorting.key]) })}
          className="gap-1.5 font-normal"
        >
          <ChevronsUpDown className="h-4 w-4 text-muted-foreground" />
          {t(SORT_LABELS[sorting.key])}
          <Direction className="h-3.5 w-3.5 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {(["name", "date", "size"] as const).map((key) => (
          <DropdownMenuCheckboxItem
            key={key}
            checked={sorting.key === key}
            onCheckedChange={() =>
              onSort({
                key,
                descending:
                  sorting.key === key ? !sorting.descending : key !== "name",
              })
            }
          >
            {t(SORT_LABELS[key])}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
