"use client";

import {
  CORTEX_ROOTS,
  type CortexRoot,
  isOwnCortexPath,
  NATIVE_WRITABLE_PREFIXES,
} from "next-vibe/agent/cortex/_shared/roots";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import {
  Div,
  type DivDragEvent,
  type DivKeyboardEvent,
} from "next-vibe/ui/components/div";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { History } from "next-vibe/ui/components/icons/History";
import { Home } from "next-vibe/ui/components/icons/Home";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { Span } from "next-vibe/ui/components/span";
import { getElementById } from "next-vibe/ui/lib/dom";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { type JSX, type ReactNode, useId, useState } from "react";

import { EntryIcon } from "./entry/entry-icon";
import { entryName } from "./entry/entry-name";
import { VirtualRows } from "./virtual-rows";
import {
  type CortexEntry,
  type FolderState,
  isDirEntry,
  isInside,
  type Place,
  ROOT_PATH,
  sortEntries,
} from "./workspace-types";

const ROW_HEIGHT = 32;
/** Leading space per level. */
const INDENT_PX = 14;

type Row =
  | { kind: "place"; id: string; place: Place; label: string; icon: ReactNode }
  | { kind: "heading"; id: string; label: string }
  | {
      kind: "entry";
      id: string;
      entry: CortexEntry;
      name: string;
      level: number;
      open: boolean;
    }
  | {
      kind: "note";
      id: string;
      level: number;
      state: "loading" | "error" | "offline" | "empty";
      folder: string;
    };

export interface SidebarProps {
  locale: CountryLanguage;
  folders: Record<string, FolderState>;
  expanded: Partial<Record<string, boolean>>;
  place: Place;
  unsaved: ReadonlySet<string>;
  /** The tree is a page of its own on a phone: rows for fingers, and the start has its own switch. */
  roomy: boolean;
  onToggle: (folder: string, open: boolean) => void;
  onOpen: (place: Place) => void;
  onRetry: (folder: string) => void;
  /** Files dropped on a folder: from this workspace, or from the device. */
  onDragPaths: (entries: CortexEntry[]) => void;
  onDropPaths: (folder: string) => void;
  onDropFiles: (folder: string, files: File[]) => void;
}

/** The person's files on top, below what comes from their chats, then the way back. */
export function Sidebar(props: SidebarProps): JSX.Element {
  const { locale, folders, expanded, place, onOpen, onToggle } = props;
  const { t } = scopedTranslation.scopedT(locale);
  const treeId = useId();
  /** Row the keys or the pointer reached, until another place opens. */
  const [reached, setReached] = useState<{
    id: string;
    from: string | undefined;
  } | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);

  const rows: Row[] = [];
  const addFolder = (folder: string, level: number): void => {
    const state = folders[folder];
    if (state?.status !== "ready") {
      rows.push({
        kind: "note",
        id: `${folder}#state`,
        level,
        state:
          state?.status === "error"
            ? state.offline
              ? "offline"
              : "error"
            : "loading",
        folder,
      });
      return;
    }
    if (state.entries.length === 0) {
      rows.push({
        kind: "note",
        id: `${folder}#empty`,
        level,
        state: "empty",
        folder,
      });
    }
    // Live roots come newest first. The person's own files are looked up by name.
    const entries = isOwnCortexPath(folder)
      ? sortEntries(
          state.entries,
          { key: "name", descending: false },
          (entry) => entryName(entry, locale),
          locale,
        )
      : [
          ...state.entries.filter(isDirEntry),
          ...state.entries.filter((entry) => !isDirEntry(entry)),
        ];
    for (const entry of entries) {
      addEntry(entry, level);
    }
  };
  const addEntry = (entry: CortexEntry, level: number): void => {
    // On a phone a folder opens as a page of its own.
    const open =
      !props.roomy && isDirEntry(entry) && expanded[entry.entryPath] === true;
    rows.push({
      kind: "entry",
      id: entry.entryPath,
      entry,
      name: entryName(entry, locale),
      level,
      open,
    });
    if (open) {
      addFolder(entry.entryPath, level + 1);
    }
  };
  const root = folders[ROOT_PATH];
  const topFolders = new Map<string, CortexEntry>(
    (root?.status === "ready" ? root.entries : []).map((entry) => [
      entry.entryPath,
      entry,
    ]),
  );
  const addRoots = (roots: readonly CortexRoot[]): void => {
    for (const path of roots) {
      const entry = topFolders.get(path);
      if (entry) {
        addEntry(entry, 1);
      }
    }
  };
  if (!props.roomy) {
    rows.push({
      kind: "place",
      id: "start",
      place: { view: "start" },
      label: t("nav.start"),
      icon: <Home className="h-4 w-4 shrink-0 text-muted-foreground" />,
    });
  }
  if (root?.status !== "ready") {
    addFolder(ROOT_PATH, 1);
  } else {
    rows.push({ kind: "heading", id: "own", label: t("nav.own") });
    addRoots(NATIVE_WRITABLE_PREFIXES);
    rows.push({ kind: "heading", id: "built", label: t("nav.built") });
    addRoots(CORTEX_ROOTS.filter((path) => !isOwnCortexPath(path)));
  }
  rows.push(
    { kind: "heading", id: "back", label: t("nav.history") },
    {
      kind: "place",
      id: "changes",
      place: { view: "changes" },
      label: t("nav.changes"),
      icon: <History className="h-4 w-4 shrink-0 text-muted-foreground" />,
    },
    {
      kind: "place",
      id: "trash",
      place: { view: "trash" },
      label: t("nav.trash"),
      icon: <Trash2 className="h-4 w-4 shrink-0 text-muted-foreground" />,
    },
  );

  const isCurrent = (row: Row): boolean =>
    row.kind === "place"
      ? row.place.view === place.view
      : row.kind === "entry" &&
        (place.view === "file" || place.view === "folder") &&
        place.path === row.id;
  const reachable: Row[] = rows.filter(
    (row) => row.kind === "entry" || row.kind === "place",
  );
  const currentId = reachable.find(isCurrent)?.id;
  const focusRow = (id: string): void => {
    setReached({ id, from: currentId });
    // The row is drawn before it can take the focus.
    requestAnimationFrame(() => getElementById(`${treeId}${id}`)?.focus());
  };
  const step = (row: Row, by: number): void => {
    const next = reachable[reachable.indexOf(row) + by];
    if (next) {
      focusRow(next.id);
    }
  };
  const openRow = (row: Row): void => {
    if (row.kind === "place") {
      onOpen(row.place);
    } else if (row.kind === "entry") {
      if (isDirEntry(row.entry)) {
        onToggle(row.id, true);
      }
      onOpen({
        view: isDirEntry(row.entry) ? "folder" : "file",
        path: row.id,
      });
    }
  };
  const onKeyDown = (event: DivKeyboardEvent, row: Row): void => {
    const isFolder = row.kind === "entry" && isDirEntry(row.entry);
    const act: Partial<Record<string, () => void>> = {
      ArrowDown: () => step(row, 1),
      ArrowUp: () => step(row, -1),
      Home: () => step(row, -reachable.indexOf(row)),
      End: () => step(row, reachable.length - 1 - reachable.indexOf(row)),
      Enter: () => openRow(row),
      " ": () => openRow(row),
      ArrowRight: () => {
        if (isFolder && row.kind === "entry") {
          if (row.open) {
            step(row, 1);
          } else {
            onToggle(row.id, true);
          }
        }
      },
      ArrowLeft: () => {
        if (isFolder && row.kind === "entry" && row.open) {
          onToggle(row.id, false);
          return;
        }
        const parent = reachable.findLast(
          ({ id }) => id !== row.id && isInside(row.id, id),
        );
        if (parent) {
          focusRow(parent.id);
        }
      },
    };
    const run = act[event.key];
    if (run) {
      event.preventDefault();
      run();
    }
  };
  const canTake = (row: Row): row is Extract<Row, { kind: "entry" }> =>
    row.kind === "entry" && isDirEntry(row.entry) && isOwnCortexPath(row.id);
  /** The person's own, except the two folders everything of theirs is in. */
  const canMove = (row: Row): row is Extract<Row, { kind: "entry" }> =>
    row.kind === "entry" && isOwnCortexPath(row.id) && row.level > 1;
  const drop = (event: DivDragEvent, folder: string): void => {
    event.preventDefault();
    event.stopPropagation();
    setDropTarget(null);
    const files = [...event.dataTransfer.files];
    if (files.length > 0) {
      props.onDropFiles(folder, files);
    } else {
      props.onDropPaths(folder);
    }
  };

  const height = props.roomy ? 44 : ROW_HEIGHT;
  const active =
    reached &&
    (reached.from === currentId || reached.id === currentId) &&
    reachable.some(({ id }) => id === reached.id)
      ? reached.id
      : currentId;
  const firstReachable = active ?? reachable[0]?.id;
  return (
    <Div
      role="tree"
      ariaLabel={t("nav.label")}
      className="flex min-h-0 flex-1 flex-col px-2 py-2"
    >
      <VirtualRows
        count={rows.length}
        rowHeight={height}
        active={
          active === undefined
            ? null
            : rows.findIndex(({ id }) => id === active)
        }
        renderRow={(index) => {
          const row = rows[index];
          if (!row) {
            return null;
          }
          if (row.kind === "heading") {
            return (
              <Div
                key={row.id}
                role="presentation"
                style={{ height }}
                title={row.label}
              >
                <Div
                  role="presentation"
                  className="flex h-full items-end truncate px-2 pb-1 text-xs font-medium text-muted-foreground"
                >
                  {row.label}
                </Div>
              </Div>
            );
          }
          if (row.kind === "note") {
            return (
              <Div key={row.id} role="presentation" style={{ height }}>
                <Div
                  role="presentation"
                  className="flex h-full items-center gap-2 px-2 text-xs text-muted-foreground"
                >
                  <Indent level={row.level} />
                  {row.state === "loading" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : row.state === "empty" ? (
                    t("folder.emptyShort")
                  ) : (
                    <>
                      {t(
                        row.state === "offline"
                          ? "search.noConnection"
                          : "folder.failed",
                      )}
                      {place.view === "folder" &&
                      place.path === row.folder ? null : (
                        // Shown beside the tree, it has its button there.
                        <Button
                          type="button"
                          variant="link"
                          size="unset"
                          className="text-xs"
                          onClick={() => props.onRetry(row.folder)}
                        >
                          {t("folder.retry")}
                        </Button>
                      )}
                    </>
                  )}
                </Div>
              </Div>
            );
          }
          const current = isCurrent(row);
          const isFolder = row.kind === "entry" && isDirEntry(row.entry);
          const label = row.kind === "entry" ? row.name : row.label;
          return (
            <Div key={row.id} role="presentation" style={{ height }}>
              <Div
                id={`${treeId}${row.id}`}
                role="treeitem"
                ariaLabel={label}
                title={row.kind === "entry" ? `${label}\n${row.id}` : undefined}
                aria-level={row.kind === "entry" ? row.level : 1}
                aria-selected={current}
                aria-expanded={
                  isFolder && !props.roomy && row.kind === "entry"
                    ? row.open
                    : undefined
                }
                tabIndex={row.id === firstReachable ? 0 : -1}
                onClick={() => {
                  setReached({ id: row.id, from: row.id });
                  openRow(row);
                }}
                onKeyDown={(event) => onKeyDown(event, row)}
                draggable={canMove(row)}
                onDragStart={(event) => {
                  if (canMove(row)) {
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", row.id);
                    props.onDragPaths([row.entry]);
                  }
                }}
                onDragOver={(event) => {
                  if (canTake(row)) {
                    event.preventDefault();
                    setDropTarget(row.id);
                  }
                }}
                onDragLeave={() => setDropTarget(null)}
                onDrop={(event) => {
                  if (canTake(row)) {
                    drop(event, row.id);
                  }
                }}
                className={cn(
                  "group flex h-full cursor-pointer items-center gap-2 rounded-md px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  current
                    ? "bg-accent font-medium text-accent-foreground"
                    : "text-foreground/90 hover:bg-accent/50",
                  dropTarget === row.id && "ring-2 ring-primary",
                )}
              >
                {row.kind === "entry" ? (
                  <>
                    <Indent level={row.level} />
                    {isFolder && !props.roomy ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="unset"
                        tabIndex={-1}
                        aria-label={t(
                          row.open ? "nav.closeFolder" : "nav.openFolder",
                          {
                            name: label,
                          },
                        )}
                        onClick={(event) => {
                          event.stopPropagation();
                          setReached({ id: row.id, from: currentId });
                          onToggle(row.id, !row.open);
                        }}
                        className={cn(
                          "-mx-1 h-6 w-5 shrink-0 text-muted-foreground",
                        )}
                      >
                        <ChevronRight
                          className={cn(
                            "h-3.5 w-3.5 transition-transform",
                            row.open && "rotate-90",
                          )}
                        />
                      </Button>
                    ) : props.roomy ? null : (
                      <Span className="w-3 shrink-0" />
                    )}
                    <EntryIcon
                      path={row.id}
                      isFolder={isFolder}
                      isOpen={row.open}
                    />
                  </>
                ) : (
                  <>
                    {props.roomy ? null : <Span className="w-3 shrink-0" />}
                    {row.icon}
                  </>
                )}
                <Span className="min-w-0 flex-1 truncate">{label}</Span>
                {row.kind === "entry" && props.unsaved.has(row.id) ? (
                  <Span
                    className="h-2 w-2 shrink-0 rounded-full bg-primary"
                    title={t("file.unsaved")}
                    ariaLabel={t("file.unsaved")}
                  />
                ) : null}
                {isFolder && props.roomy ? (
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                ) : null}
              </Div>
            </Div>
          );
        }}
      />
    </Div>
  );
}

function Indent({ level }: { level: number }): JSX.Element | null {
  return level > 1 ? (
    <Span style={{ width: (level - 1) * INDENT_PX, flexShrink: 0 }} />
  ) : null;
}
