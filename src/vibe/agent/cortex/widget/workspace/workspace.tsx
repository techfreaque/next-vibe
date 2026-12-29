"use client";

import { FileOpenerProvider } from "next-vibe/agent/cortex/_shared/file-opener";
import { readableFileName } from "next-vibe/agent/cortex/_shared/readable-file-name";
import {
  cortexFolderName,
  DOCUMENTS_PREFIX,
  foldersTo,
  isOwnCortexPath,
  MEMORIES_PREFIX,
} from "next-vibe/agent/cortex/_shared/roots";
import dreamDefinitions from "next-vibe/agent/cortex/dream/definition";
import listDefinitions from "next-vibe/agent/cortex/list/definition";
import overviewDefinitions from "next-vibe/agent/cortex/list/overview/definition";
import readDefinitions from "next-vibe/agent/cortex/read/definition";
import { scopedTranslation as readTranslation } from "next-vibe/agent/cortex/read/i18n";
import { scopedTranslation as revisionsTranslation } from "next-vibe/agent/cortex/revisions/i18n";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import writeDefinitions from "next-vibe/agent/cortex/write/definition";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "next-vibe/ui/components/alert-dialog";
import { Button } from "next-vibe/ui/components/button";
import {
  Div,
  type DivKeyboardEvent,
  type DivRefObject,
} from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { FilePlus } from "next-vibe/ui/components/icons/FilePlus";
import { FolderPlus } from "next-vibe/ui/components/icons/FolderPlus";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Upload } from "next-vibe/ui/components/icons/Upload";
import { X } from "next-vibe/ui/components/icons/X";
import { Input, type InputRefObject } from "next-vibe/ui/components/input";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useRouter } from "next-vibe/ui/hooks/use-navigation";
import { useResizeObserver } from "next-vibe/ui/hooks/use-resize-observer";
import { toast } from "next-vibe/ui/hooks/use-toast";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import {
  addWindowListener,
  getElementById,
  isTextEntryFocused,
} from "next-vibe/ui/lib/dom";
import { getSessionItem, setSessionItem } from "next-vibe/ui/lib/storage";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { WidgetIsland } from "next-vibe/unified-ui/_shared/widget-island";
import {
  useIsOnline,
  whileConnected,
} from "next-vibe/unified-ui/hooks/online-manager";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import {
  type JSX,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useCortexFilesStore } from "../store";
import type { EntryAction } from "./entry/entry-menu";
import {
  editableName,
  entryName,
  folderLabel,
  typedFileName,
  typedFolderName,
} from "./entry/entry-name";
import { correctId } from "./entry/file-row";
import { realHref } from "./entry/real-href";
import { FileView } from "./file/file-view";
import { MoveDialog, NameDialog } from "./file-dialogs";
import { FolderView } from "./folder/folder-view";
import { ChangesView } from "./history/changes-view";
import { TrashView } from "./history/trash-view";
import { DREAM } from "./overview/night-details";
import {
  OVERVIEW,
  OverviewView,
  type Starting,
} from "./overview/overview-view";
import { PlaceTitle } from "./place-title";
import { SearchBox } from "./search/search-box";
import { SearchView } from "./search/search-view";
import { Sidebar } from "./sidebar";
import { useFileActions } from "./use-file-actions";
import {
  type CortexEntry,
  folderOf,
  type FolderState,
  isDirEntry,
  isDirty,
  isInside,
  type Named,
  type OpenFile,
  type Place,
  readWorkspaceSession,
  ROOT_PATH,
  type SaveState,
  type Sorting,
  workspaceSessionKey,
  writeWorkspaceSession,
} from "./workspace-types";

/** Below this the tree is a page of its own. */
const SIDEBAR_FROM = 720;
/** From here on details and history stand beside the text. */
const SIDE_PANEL_FROM = 1080;
/** More names make nobody read them. */
const NAMED_IN_QUESTION = 8;
const IDLE: SaveState = { status: "idle" };

interface CortexWorkspaceProps {
  place: Place;
  /** `replace`: the same step of the way, asked differently. */
  onPlace: (place: Place, how?: { replace: boolean }) => void;
  /** The workspace leads somewhere else, e.g. to a chat. */
  onLeave?: () => void;
  /** Left end of the bar: the way back, or a picture. */
  leading: ReactNode;
  /** The name of all this. A phone has no room to show it. */
  heading: ReactNode;
  /** Right end of the bar. */
  trailing?: ReactNode;
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
}

/** The file or folder a place shows, if it shows one. */
function pathOf(place: Place): string | null {
  return place.view === "file" || place.view === "folder" ? place.path : null;
}

type Question =
  | { kind: "newFile" | "newFolder"; folder: string }
  | { kind: "rename"; entry: CortexEntry }
  | { kind: "move"; entries: CortexEntry[] }
  | { kind: "delete"; entries: CortexEntry[]; usedIn: readonly string[] }
  | { kind: "close"; path: string };

function FolderSnapshot({
  path,
  user,
  logger,
  onSnapshot,
}: {
  path: string;
  user: JwtPayloadType;
  logger: EndpointLogger;
  onSnapshot: (path: string, state: FolderState) => void;
}): null {
  const { response } = useEndpoint(
    listDefinitions,
    useMemo(() => ({ read: { initialState: { path } } }), [path]),
    logger,
    user,
  ).read;
  const connected = useIsOnline();
  useEffect(() => {
    if (!response && !connected) {
      // Without a connection the question waits, and no answer says so.
      onSnapshot(path, { status: "error", message: "", offline: true });
    } else if (response) {
      onSnapshot(
        path,
        response.success
          ? { status: "ready", ...response.data }
          : {
              status: "error",
              message: response.message,
              offline: response.noHttpResponse === true,
            },
      );
    }
  }, [connected, onSnapshot, path, response]);
  return null;
}

/** Open in the tree: every folder above the place. */
function openedBy(place: Place): Record<string, boolean> {
  return place.view === "file" || place.view === "folder"
    ? Object.fromEntries(
        foldersTo(folderOf(place.path)).map((path) => [path, true]),
      )
    : {};
}

/**
 * Everything the assistant keeps for a person, in one interface: the same in
 * the dialog, on the full page and on a phone. Only the width differs.
 */
export function CortexWorkspace(props: CortexWorkspaceProps): JSX.Element {
  return (
    <WidgetIsland
      endpoint={listDefinitions.GET}
      locale={props.locale}
      user={props.user}
      platform={props.platform}
    >
      <Workspace {...props} />
    </WidgetIsland>
  );
}

/**
 * The code of what is opened later. Loaded ahead: once the connection is gone
 * it could not come any more.
 */
async function loadLaterViews(): Promise<void> {
  // What does not come now is asked for again when it is opened.
  await Promise.allSettled([
    import("next-vibe/agent/cortex/revisions/changes/widget"),
    import("next-vibe/agent/cortex/revisions/trash/widget"),
  ]);
}

function Workspace({
  place,
  onPlace,
  onLeave,
  leading,
  heading,
  trailing,
  locale,
  user,
  platform,
}: CortexWorkspaceProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: readT } = readTranslation.scopedT(locale);
  const { t: revisionsT } = revisionsTranslation.scopedT(locale);
  const logger = useLogger();
  const router = useRouter();
  const searchId = useId();
  const titleId = useId();
  const frame = useRef<DivRefObject | null>(null);
  const { width } = useResizeObserver(frame);
  const connected = useIsOnline();
  const narrow = width < SIDEBAR_FROM;
  const wide = width >= SIDE_PANEL_FROM;

  const overview = useEndpoint(overviewDefinitions, OVERVIEW, logger, user);
  // Asked for here, so that the overview is whole when it is opened offline.
  useEndpoint(dreamDefinitions, DREAM, logger, user);
  useEffect(() => {
    void loadLaterViews();
  }, []);
  const showChanges = useCallback(
    (): void => onPlace({ view: "changes" }),
    [onPlace],
  );
  const actions = useFileActions({
    locale,
    user,
    logger,
    onShowChanges: showChanges,
  });
  const { files, change, leftFor, setLeftFor } = useCortexFilesStore();
  const [folders, setFolders] = useState<Record<string, FolderState>>({});
  // A reload of this browser tab keeps the open files and folders.
  const sessionKey = workspaceSessionKey(user.id);
  const [before] = useState(() =>
    readWorkspaceSession(getSessionItem(sessionKey, logger)),
  );
  const [expanded, setExpanded] = useState<Partial<Record<string, boolean>>>(
    () => ({
      ...Object.fromEntries(before.expanded.map((path) => [path, true])),
    }),
  );
  // The way to what is in view shows by itself, and closes again after it.
  const shownOpen = useMemo(
    () => ({ ...openedBy(place), ...expanded }),
    [expanded, place],
  );
  /** What a file is stands beside its text, until it is closed once. */
  const [aside, setAside] = useState(true);
  const [sorting, setSorting] = useState<Sorting>({
    key: "name",
    descending: false,
  });
  const [saves, setSaves] = useState<Record<string, SaveState>>({});
  /** The file in view was opened from the overview: the way back leads there. */
  const [fromStart, setFromStart] = useState(false);
  /** The file that was opened to be corrected. */
  const [toEdit, setToEdit] = useState<string | null>(null);
  /** The note corrected on the overview, and whether it has a tab of its own. */
  const [correcting, setCorrecting] = useState<{
    path: string;
    hadTab: boolean;
  } | null>(null);
  const [corrected, setCorrected] = useState<string | null>(null);
  /** The first memory of a topic, kept here while other places are looked at. */
  const [starting, setStarting] = useState<Starting | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const dragged = useRef<CortexEntry[]>([]);
  const picker = useRef<InputRefObject | null>(null);
  const uploadFolder = useRef(DOCUMENTS_PREFIX);

  const onSnapshot = useCallback(
    (path: string, state: FolderState): void =>
      setFolders((now) => {
        const loadedBefore = now[path];
        // What was loaded stays, also when asking again did not work.
        return {
          ...now,
          [path]:
            state.status === "error" && loadedBefore?.status === "ready"
              ? { ...loadedBefore, offline: state.offline }
              : state,
        };
      }),
    [],
  );

  useEffect(() => {
    change((open) => [
      ...open,
      ...before.files
        .filter((path) => !open.some((file) => file.path === path))
        .map((path) => ({ path, draft: undefined, base: undefined })),
    ]);
  }, [before, change]);

  /** Back in a search: the result it was left for has the focus again. */
  const cameFrom =
    place.view === "search" && leftFor?.query === place.query
      ? leftFor.path
      : null;
  // Whoever opens something goes on there. In the tree the next row is next, in
  // the search box the next letter.
  const keepsFocus = useRef(false);
  const placeKey = JSON.stringify(place);
  useEffect(() => {
    if (!keepsFocus.current && toEdit === null && cameFrom === null) {
      getElementById(titleId)?.focus({ preventScroll: true });
    }
    keepsFocus.current = false;
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new place is what it waits for
  }, [cameFrom, placeKey, titleId, toEdit]);

  // For listeners, and for what goes on after a wait.
  const latest = useRef({
    place,
    save: (): void => undefined,
    undo: (): void => undefined,
  });
  const placePath = pathOf(place);
  const filePath = place.view === "file" ? place.path : null;
  // The file in view is an open file.
  useEffect(() => {
    if (filePath !== null) {
      change((open) =>
        open.some(({ path }) => path === filePath)
          ? open
          : [...open, { path: filePath, draft: undefined, base: undefined }],
      );
    }
  }, [change, filePath]);

  const session = writeWorkspaceSession({
    files: files.map(({ path }) => path),
    expanded: Object.keys(expanded).filter((path) => expanded[path]),
  });
  useEffect(() => {
    setSessionItem(sessionKey, session, logger);
  }, [sessionKey, session, logger]);

  const hasUnsaved =
    files.some(isDirty) || (starting?.text.trim() ?? "") !== "";
  useEffect(() => {
    if (!hasUnsaved) {
      return undefined;
    }
    return addWindowListener("beforeunload", (event) => event.preventDefault());
  }, [hasUnsaved]);

  const loaded = useMemo(
    () => [
      ...new Set([
        ROOT_PATH,
        // Closed or not: their names are searched and offered.
        MEMORIES_PREFIX,
        DOCUMENTS_PREFIX,
        ...Object.keys(shownOpen).filter((path) => shownOpen[path]),
        ...(place.view === "folder" ? [place.path] : []),
      ]),
    ],
    [shownOpen, place],
  );
  /** Every file and folder whose name is known, once. */
  const known = useMemo(
    () =>
      loaded.flatMap((path) => {
        const state = folders[path];
        return state?.status === "ready" ? state.entries : [];
      }),
    [folders, loaded],
  );
  // The browser does not always say it: a question that never arrived does.
  const online =
    connected &&
    !loaded.some((path) => {
      const state = folders[path];
      return state !== undefined && "offline" in state && state.offline;
    });
  const told = overview.read?.data;
  const names = useMemo(() => {
    const described = [
      ...(told?.paths ?? []),
      ...(told?.topics.flatMap((topic) => topic.files) ?? []),
      ...(told?.recent ?? []),
      ...loaded.flatMap((path) => {
        const state = folders[path];
        return state?.status === "ready" ? (state.recent ?? []) : [];
      }),
    ];
    return new Map([
      ...described.flatMap(({ path, title }) =>
        title ? [[path, title] as const] : [],
      ),
      ...known.flatMap((entry) => {
        const name =
          entry.title ?? (isDirEntry(entry) ? entry.name : undefined);
        return name ? [[entry.entryPath, name] as const] : [];
      }),
    ]);
  }, [folders, known, loaded, told]);
  /** The other files beside one of the person's own. */
  const siblingsOf = (path: string): CortexEntry[] => {
    const state = isOwnCortexPath(path) ? folders[folderOf(path)] : undefined;
    return state?.status === "ready"
      ? state.entries.filter(
          (entry) =>
            !isDirEntry(entry) &&
            entry.entryPath !== path &&
            // A note without a word leads nowhere.
            (!entry.entryPath.endsWith(".md") || Boolean(entry.excerpt)),
        )
      : [];
  };
  const nameOf = (path: string): string =>
    names.get(path) ?? readableFileName(path, locale);
  const named = useMemo((): Named[] => {
    const texts = new Map(
      told?.topics.flatMap(({ files: notes }) =>
        notes.map(({ path, excerpt }) => [path, excerpt] as const),
      ),
    );
    return [
      ...new Map([
        ...(told?.paths ?? []).map(
          ({ path }) => [path, { path, isFolder: false, text: "" }] as const,
        ),
        ...known.map(
          (entry) =>
            [
              entry.entryPath,
              {
                path: entry.entryPath,
                isFolder: isDirEntry(entry),
                text: entry.excerpt ?? "",
              },
            ] as const,
        ),
      ]).values(),
    ].map(({ path, isFolder, text }) => ({
      path,
      isFolder,
      text: text || texts.get(path),
      name: isFolder
        ? cortexFolderName(path, locale, names.get(path))
        : (names.get(path) ?? readableFileName(path, locale)),
    }));
  }, [known, locale, names, told]);
  // Deleted or moved elsewhere, e.g. in a chat: its tab leads nowhere. Text
  // that was not saved keeps it.
  const existing = useMemo(
    () =>
      told &&
      new Set([
        ...told.paths.map(({ path }) => path),
        ...known.map((entry) => entry.entryPath),
      ]),
    [known, told],
  );
  const opener = {
    open: (path: string): void => openFile(path),
    nameOf: (path: string): string | undefined => names.get(path),
    isGone: (path: string): boolean =>
      isOwnCortexPath(path) && existing?.has(path) === false,
    openTrash: (): void => go({ view: "trash" }),
  };
  const tabs = files.filter((file) =>
    narrow
      ? // A phone goes back to a list. Only text that waits needs a reminder.
        isDirty(file) &&
        file.path !== placePath &&
        file.path !== correcting?.path
      : (correcting?.path !== file.path || correcting.hadTab) &&
        (isDirty(file) ||
          file.path === placePath ||
          !isOwnCortexPath(file.path) ||
          !existing ||
          existing.has(file.path)),
  );
  const unsaved = useMemo(
    () => new Set(files.filter(isDirty).map(({ path }) => path)),
    [files],
  );

  const openReal = (href: string): void => {
    onLeave?.();
    router.push(`/${locale}${href}`);
  };
  const go = (next: Place, how: "read" | "edit" = "read"): void => {
    setToEdit(how === "edit" ? pathOf(next) : null);
    setCorrecting(null);
    setCorrected(null);
    setLeftFor(null);
    setFromStart(
      next.view === "file" &&
        (place.view === "start" || (place.view === "file" && fromStart)),
    );
    // A folder closed by hand does not hide what is opened inside it.
    const way = openedBy(next);
    setExpanded((now) =>
      Object.fromEntries(
        Object.entries(now).filter(([path, open]) => open || !way[path]),
      ),
    );
    onPlace(
      next.view === "folder" && next.path === ROOT_PATH
        ? { view: narrow ? "browse" : "start" }
        : next,
    );
  };
  /** Leads on after a wait, unless another place was opened meanwhile. */
  const goFrom = (from: Place, next: Place): void => {
    if (JSON.stringify(latest.current.place) === JSON.stringify(from)) {
      go(next);
    }
  };
  const openToEdit = (path: string): void => go({ view: "file", path }, "edit");
  const openFolder = (path: string): void => go({ view: "folder", path });
  /** A chat or a skill opens where it lives, everything else here. */
  const openFile = (path: string): void => {
    const href = realHref(path);
    if (href) {
      openReal(href);
    } else {
      go({ view: "file", path });
    }
  };
  const openEntry = (entry: CortexEntry): void =>
    isDirEntry(entry) ? openFolder(entry.entryPath) : openFile(entry.entryPath);
  const openPlace = (next: Place): void =>
    next.view === "file" ? openFile(next.path) : go(next);

  const setDraft = (
    path: string,
    draft: string | undefined,
    base?: string,
  ): void => {
    const written = {
      path,
      draft,
      base: draft === undefined ? undefined : base,
    };
    change((open) =>
      open.some((file) => file.path === path)
        ? open.map((file) => (file.path === path ? written : file))
        : [...open, written],
    );
    setSaves((now) => ({ ...now, [path]: IDLE }));
  };

  /** Says whether the file now holds what was written. */
  const save = async (path: string): Promise<boolean> => {
    const file = files.find((open) => open.path === path);
    if (file?.draft === undefined || saves[path]?.status === "saving") {
      return false;
    }
    const { draft, base } = file;
    const say = (state: SaveState): void =>
      setSaves((now) => ({ ...now, [path]: state }));
    say({ status: "saving" });
    const stored = await whileConnected(
      async (signal) => {
        const answer = await apiClient.fetch(
          readDefinitions.GET,
          logger,
          user,
          { path },
          undefined,
          locale,
          { staleTime: 0, signal },
        );
        return signal.aborted ? null : answer;
      },
      () => null,
    );
    if (!stored?.success) {
      say({
        status: "error",
        message: stored?.message ?? t("needsConnection"),
      });
      return false;
    }
    if (base !== undefined && stored.data.content !== base) {
      // Changed in the meantime: the file view shows it and asks.
      await actions.refresh();
      say(IDLE);
      return false;
    }
    const changeId = crypto.randomUUID();
    const result = await apiClient.mutate(
      writeDefinitions.POST,
      logger,
      user,
      { path, content: draft, createParents: true, changeId },
      undefined,
      locale,
    );
    if (!result.success) {
      say({ status: "error", message: result.message });
      return false;
    }
    actions.remember(changeId, [nameOf(path)], () => setCorrected(null));
    await actions.refresh();
    // Keep what was typed while the save ran.
    change((open) =>
      open.map((item) =>
        item.path !== path
          ? item
          : item.draft === draft
            ? { path, draft: undefined, base: undefined }
            : { ...item, base: draft },
      ),
    );
    say({ status: "saved" });
    return true;
  };

  const correct = (path: string): void => {
    setCorrected(null);
    setCorrecting({ path, hadTab: files.some((file) => file.path === path) });
  };
  const endCorrection = ({
    path,
    hadTab,
  }: NonNullable<typeof correcting>): void => {
    if (hadTab) {
      setDraft(path, undefined);
    } else {
      forget((open) => open === path);
    }
    setCorrecting(null);
    requestAnimationFrame(() => getElementById(correctId(path))?.focus());
  };
  const saveCorrection = async (): Promise<void> => {
    if (correcting && (await save(correcting.path))) {
      endCorrection(correcting);
      setCorrected(correcting.path);
    }
  };

  const forget = (gone: (path: string) => boolean): void =>
    change((open) => open.filter(({ path }) => !gone(path)));
  const closeFile = (path: string): void => {
    const at = files.findIndex((file) => file.path === path);
    const rest = files.filter((file) => file.path !== path);
    forget((open) => open === path);
    if (place.view === "file" && place.path === path) {
      const next = rest[Math.min(at, rest.length - 1)];
      go(next ? { view: "file", path: next.path } : { view: "start" });
    }
  };

  const target =
    place.view === "folder" && isOwnCortexPath(place.path)
      ? place.path
      : place.view === "file" && isOwnCortexPath(place.path)
        ? folderOf(place.path)
        : DOCUMENTS_PREFIX;

  const moveInto = async (
    entries: readonly CortexEntry[],
    folder: string,
  ): Promise<void> => {
    const moves = entries
      .filter(
        ({ entryPath }) =>
          folderOf(entryPath) !== folder && !isInside(folder, entryPath),
      )
      .map((entry) => ({
        from: entry.entryPath,
        to: `${folder}/${entry.name}`,
        name: entryName(entry, locale),
      }));
    if (moves.length > 0) {
      await actions.move(moves, follow);
    }
  };
  /** Takes open files and the place in view along to the new path. */
  const follow = (moves: readonly { from: string; to: string }[]): void => {
    const newPath = (path: string): string => {
      const move = moves.find(({ from }) => isInside(path, from));
      return move ? `${move.to}${path.slice(move.from.length)}` : path;
    };
    change((open) => {
      const moved = open.map((file) => ({ ...file, path: newPath(file.path) }));
      // The target can be open already.
      return moved.filter(
        ({ path }, at) => moved.findIndex((file) => file.path === path) === at,
      );
    });
    const now = latest.current.place;
    const path = pathOf(now);
    if (path !== null && newPath(path) !== path) {
      go({
        view: now.view === "file" ? "file" : "folder",
        path: newPath(path),
      });
    }
  };
  const removeAll = async (entries: readonly CortexEntry[]): Promise<void> => {
    const deleted = await actions.remove(entries);
    const gone = (path: string): boolean =>
      deleted.some(({ entryPath }) => isInside(path, entryPath));
    forget(gone);
    const path = pathOf(latest.current.place);
    if (path !== null && gone(path)) {
      const [first] = deleted;
      openFolder(first ? folderOf(first.entryPath) : ROOT_PATH);
    }
  };
  const createNote = async (
    folder: string,
    name: string,
  ): Promise<string | null> => {
    const made = await actions.createFile(`${folder}/${typedFileName(name)}`);
    if (made) {
      go({ view: "file", path: made });
    }
    return made;
  };
  const saveStarting = async (): Promise<void> => {
    if (!starting || starting.saving || starting.text.trim() === "") {
      return;
    }
    const { folder, name, text } = starting;
    setStarting({ ...starting, saving: true });
    const changeId = crypto.randomUUID();
    const made = await actions.createFile(
      `${folder}/${typedFileName(name)}`,
      `${text.trim()}\n`,
      changeId,
    );
    // Not stored: what was written stays in the field.
    setStarting(made ? null : { ...starting, saving: false });
    if (made) {
      actions.remember(changeId, [name], () => {
        setCorrected(null);
        // The row that had the keyboard is gone.
        getElementById(titleId)?.focus();
      });
      setCorrected(made);
      requestAnimationFrame(() => getElementById(correctId(made))?.focus());
    }
  };
  const upload = async (
    folder: string,
    chosen: readonly File[],
  ): Promise<void> => {
    const paths = await actions.upload(folder, chosen);
    const [only] = paths;
    goFrom(
      place,
      only && paths.length === 1
        ? { view: "file", path: only }
        : { view: "folder", path: folder },
    );
  };
  const pickFiles = (folder: string): void => {
    uploadFolder.current = folder;
    picker.current?.click?.();
  };
  const askDelete = async (entries: CortexEntry[]): Promise<void> => {
    actions.quiet();
    setQuestion({ kind: "delete", entries, usedIn: [] });
    const [only] = entries;
    if (entries.length !== 1 || !only || isDirEntry(only)) {
      return;
    }
    const file = await apiClient.fetch(
      readDefinitions.GET,
      logger,
      user,
      { path: only.entryPath },
      undefined,
      locale,
    );
    const usedIn = file.success ? (file.data.usedIn ?? []) : [];
    setQuestion((open) =>
      open?.kind === "delete" && open.entries === entries
        ? { ...open, usedIn }
        : open,
    );
  };
  const copyText = async (text: string, said: string): Promise<void> => {
    if (await copyToClipboard(text, logger)) {
      toast({ title: said });
    }
  };

  const copyFile = async (path: string): Promise<void> => {
    const file = await apiClient.fetch(
      readDefinitions.GET,
      logger,
      user,
      { path },
      undefined,
      locale,
    );
    if (file.success) {
      await copyText(file.data.content, t("done.textCopied"));
    } else {
      toast({ title: file.message, variant: "destructive" });
    }
  };

  const act = (action: EntryAction, entry: CortexEntry): void => {
    const path = entry.entryPath;
    const run: Record<EntryAction, () => void> = {
      pick: () => undefined,
      asText: () => go({ view: "file", path }),
      rename: () => setQuestion({ kind: "rename", entry }),
      move: () => setQuestion({ kind: "move", entries: [entry] }),
      copy: () => void actions.copy(entry),
      copyPath: () => void copyText(path, t("done.pathCopied")),
      copyText: () => void copyFile(path),
      download: () => actions.download(path, isDirEntry(entry)),
      pin: () => void actions.setPinned(path, true),
      unpin: () => void actions.setPinned(path, false),
      keep: () =>
        void actions.keepMedia(path).then((kept) => {
          if (kept) {
            goFrom(place, { view: "file", path: kept });
          }
          return undefined;
        }),
      delete: () => void askDelete([entry]),
    };
    run[action]();
  };

  useLayoutEffect(() => {
    latest.current.place = place;
    latest.current.undo = actions.undoLast;
    latest.current.save = (): void => {
      if (place.view === "file") {
        void save(place.path);
      } else if (place.view === "start") {
        void (starting ? saveStarting() : saveCorrection());
      }
    };
  });
  useEffect(
    () =>
      addWindowListener("keydown", (event) => {
        if (
          !(event.ctrlKey || event.metaKey) ||
          event.altKey ||
          event.shiftKey
        ) {
          return;
        }
        const key = event.key.toLowerCase();
        if (key === "s") {
          event.preventDefault();
          latest.current.save();
        } else if (key === "z" && !isTextEntryFocused()) {
          event.preventDefault();
          latest.current.undo();
        } else if (key === "k" || key === "p") {
          event.preventDefault();
          event.stopPropagation();
          getElementById(searchId)?.focus();
        }
      }),
    [latest, searchId],
  );

  const openedFile: OpenFile | null =
    place.view === "file"
      ? (files.find(({ path }) => path === place.path) ?? {
          path: place.path,
          draft: undefined,
          base: undefined,
        })
      : null;

  const sidebar = (
    <Sidebar
      locale={locale}
      folders={folders}
      expanded={shownOpen}
      place={place}
      unsaved={unsaved}
      roomy={narrow}
      onToggle={(folder, open) =>
        setExpanded((now) => ({ ...now, [folder]: open }))
      }
      onOpen={(next) => {
        keepsFocus.current = !narrow;
        openPlace(next);
      }}
      onRetry={() => void actions.refresh()}
      onDragPaths={(entries) => {
        dragged.current = entries;
      }}
      onDropPaths={(folder) => void moveInto(dragged.current, folder)}
      onDropFiles={(folder, dropped) => void upload(folder, dropped)}
    />
  );

  const showPlace = (): JSX.Element => {
    switch (place.view) {
      case "start":
        return (
          <OverviewView
            titleId={titleId}
            locale={locale}
            user={user}
            logger={logger}
            onOpen={openPlace}
            onNewFile={(folder) => setQuestion({ kind: "newFile", folder })}
            starting={starting}
            onStarting={setStarting}
            onSaveStarting={() => void saveStarting()}
            onEdit={correct}
            correction={
              correcting
                ? {
                    file: files.find(
                      ({ path }) => path === correcting.path,
                    ) ?? {
                      path: correcting.path,
                      draft: undefined,
                      base: undefined,
                    },
                    save: saves[correcting.path] ?? IDLE,
                    onDraft: setDraft,
                    onSave: () => void saveCorrection(),
                    onCancel: () => endCorrection(correcting),
                    onFull: () => openToEdit(correcting.path),
                  }
                : null
            }
            corrected={corrected}
            onUndoCorrection={() => {
              actions.undoLast();
              if (corrected) {
                getElementById(correctId(corrected))?.focus();
              }
            }}
            onRetry={() => void actions.refresh()}
          />
        );
      case "browse":
        return sidebar;
      case "search":
        return (
          <SearchView
            query={place.query}
            titleId={titleId}
            online={online}
            names={named}
            onRetry={() => void actions.refresh()}
            locale={locale}
            user={user}
            logger={logger}
            cameFrom={cameFrom}
            onOpenFile={(path) => {
              openFile(path);
              setLeftFor({ query: place.query, path });
            }}
          />
        );
      case "folder":
        return (
          <FolderView
            key={place.path}
            path={place.path}
            titleId={titleId}
            state={folders[place.path]}
            names={names}
            narrow={width - (narrow ? 0 : 288) < 640}
            phone={narrow}
            sorting={sorting}
            locale={locale}
            user={user}
            logger={logger}
            onSort={setSorting}
            onOpenEntry={openEntry}
            onOpenFile={openFile}
            onOpenFolder={openFolder}
            onAction={act}
            onMoveMany={(entries) => setQuestion({ kind: "move", entries })}
            onDeleteMany={(entries) => void askDelete(entries)}
            onDragPaths={(entries) => {
              dragged.current = entries;
            }}
            onDropPaths={(folder) => void moveInto(dragged.current, folder)}
            onDropFiles={(folder, dropped) => void upload(folder, dropped)}
            onRetry={() => void actions.refresh()}
            onNewFile={() =>
              setQuestion({ kind: "newFile", folder: place.path })
            }
            onUpload={() => pickFiles(place.path)}
          />
        );
      case "file":
        return (
          <FileView
            key={place.path}
            file={openedFile ?? { ...place, draft: undefined, base: undefined }}
            title={names.get(place.path)}
            titleId={titleId}
            startInEdit={toEdit === place.path}
            names={names}
            paths={(told?.paths ?? []).map(({ path }) => path)}
            siblings={siblingsOf(place.path)}
            wide={wide}
            narrow={narrow}
            save={saves[place.path] ?? IDLE}
            locale={locale}
            user={user}
            logger={logger}
            onDraft={setDraft}
            onSave={(path) => void save(path)}
            onRealPath={(from, to) => follow([{ from, to }])}
            onOpenFile={openFile}
            onOpenFolder={openFolder}
            onOpenReal={openReal}
            onOpenPlace={go}
            onAction={act}
            aside={aside}
            onAside={setAside}
          />
        );
      case "changes":
        return (
          <ChangesView
            title={
              <PlaceTitle id={titleId} className="px-4">
                {t("nav.changes")}
              </PlaceTitle>
            }
            wide={wide}
            hasDraft={(path) => unsaved.has(path)}
            locale={locale}
            user={user}
            logger={logger}
            platform={platform}
          />
        );
      default:
        return (
          <TrashView
            title={
              <PlaceTitle id={titleId} className="px-4">
                {t("nav.trash")}
              </PlaceTitle>
            }
            locale={locale}
            user={user}
            logger={logger}
            platform={platform}
          />
        );
    }
  };

  const search = (
    <SearchBox
      id={searchId}
      names={named}
      roomy={narrow}
      locale={locale}
      user={user}
      logger={logger}
      onOpen={openPlace}
      onSearch={(query) => {
        const next: Place = { view: "search", query };
        if (place.view === "search") {
          // Another question in the same box: no new step for Back.
          keepsFocus.current = true;
          onPlace(next, { replace: true });
        } else {
          go(next);
        }
      }}
      asked={place.view === "search" ? place.query : ""}
    />
  );
  const skip = (
    <Button
      type="button"
      variant="outline"
      size="sm"
      // Past the tree and the open files.
      className="sr-only shrink-0 focus:not-sr-only focus:px-3"
      onClick={() => getElementById(titleId)?.focus()}
    >
      {t("nav.skip")}
    </Button>
  );
  const create = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size={narrow ? "icon" : "sm"}
          // Nothing can be made without a connection.
          disabled={!online}
          aria-label={t("create.label")}
          title={online ? t("create.label") : t("needsConnection")}
          className="shrink-0"
        >
          <Plus className="h-4 w-4" />
          {narrow ? null : t("create.label")}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={narrow ? "end" : "start"} className="w-56">
        <DropdownMenuLabel className="truncate text-xs font-normal text-muted-foreground">
          {t("create.into", {
            folder: cortexFolderName(target, locale, names.get(target)),
          })}
        </DropdownMenuLabel>
        <DropdownMenuItem
          className="gap-2"
          onSelect={() => setQuestion({ kind: "newFile", folder: target })}
        >
          <FilePlus className="h-4 w-4" />
          {t("create.file")}
        </DropdownMenuItem>
        <DropdownMenuItem
          className="gap-2"
          onSelect={() => setQuestion({ kind: "newFolder", folder: target })}
        >
          <FolderPlus className="h-4 w-4" />
          {t("create.folder")}
        </DropdownMenuItem>
        <DropdownMenuItem className="gap-2" onSelect={() => pickFiles(target)}>
          <Upload className="h-4 w-4" />
          {t("create.upload")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
  const inside = place.view !== "start" && place.view !== "browse";
  /** On a phone overview and files are two pages. */
  const switcher = (
    <Div className="flex min-w-0 flex-1 gap-1 rounded-lg bg-muted p-1">
      {(["start", "browse"] as const).map((view) => (
        <Button
          key={view}
          type="button"
          variant="ghost"
          size="unset"
          aria-pressed={place.view === view}
          onClick={() => go({ view })}
          className={cn(
            "h-9 min-w-0 flex-1 px-2 text-sm",
            place.view === view
              ? "bg-background shadow-sm"
              : "text-muted-foreground",
          )}
        >
          <Span className="truncate">
            {t(view === "start" ? "nav.start" : "nav.files")}
          </Span>
        </Button>
      ))}
    </Div>
  );

  if (width === 0) {
    // The width decides the layout, and only the browser knows it.
    return (
      <Div ref={frame} className="flex h-full flex-col bg-background">
        <Div className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          {leading}
          {heading}
        </Div>
        {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- the shared Div needs the role to announce loading */}
        <Div role="status" className="flex min-h-0 flex-1">
          <Span className="sr-only">{t("start.loading")}</Span>
          <Div className="hidden w-72 shrink-0 flex-col gap-4 border-r px-4 py-4 md:flex">
            {["w-24", "w-36", "w-32", "w-28", "w-36", "w-24"].map(
              (length, row) => (
                <Skeleton key={row} className={cn("h-3", length)} />
              ),
            )}
          </Div>
          <Div className="flex min-w-0 flex-1 flex-col gap-3 px-4 py-8 sm:px-8">
            <Skeleton className="h-6 w-56" />
            <Skeleton className="h-3 w-full max-w-md" />
            <Skeleton className="h-3 w-full max-w-sm" />
          </Div>
        </Div>
      </Div>
    );
  }

  return (
    <Div
      ref={frame}
      className="flex h-full min-h-0 flex-col overflow-hidden bg-background text-foreground"
    >
      {loaded.map((path) => (
        <FolderSnapshot
          key={path}
          path={path}
          user={user}
          logger={logger}
          onSnapshot={onSnapshot}
        />
      ))}
      <Input
        ref={picker}
        type="file"
        multiple
        // The menu item opens it, nobody walks into it.
        className="hidden"
        onChange={(event) => {
          const chosen = [...(event.target.files ?? [])];
          if (picker.current) {
            // The same file can be chosen again.
            picker.current.value = "";
          }
          if (chosen.length > 0) {
            void upload(uploadFolder.current, chosen);
          }
        }}
      />

      {narrow ? (
        <Div className="flex shrink-0 flex-col gap-2 border-b px-3 py-2">
          <Div className="flex min-h-10 items-center gap-2">
            {inside ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="-ml-2 h-10 min-w-0 gap-1 px-2"
                onClick={() =>
                  fromStart
                    ? go({ view: "start" })
                    : placePath === null
                      ? go({ view: "browse" })
                      : openFolder(folderOf(placePath))
                }
              >
                <ChevronLeft className="h-5 w-5 shrink-0" />
                <Span className="truncate">
                  {fromStart
                    ? t("nav.start")
                    : placePath === null || folderOf(placePath) === ROOT_PATH
                      ? t("nav.files")
                      : folderLabel(folderOf(placePath), locale, names)}
                </Span>
              </Button>
            ) : (
              <>
                {leading}
                <Div className="sr-only">{heading}</Div>
                {switcher}
              </>
            )}
            <Div className="ml-auto flex shrink-0 items-center gap-1">
              {create}
              {trailing}
            </Div>
          </Div>
          {place.view === "file" ? null : search}
          {skip}
        </Div>
      ) : (
        <Div className="flex h-12 shrink-0 items-center gap-3 border-b px-4">
          <Div className="flex w-[16.25rem] shrink-0 items-center gap-2">
            {leading}
            {heading}
          </Div>
          {/* What was done is said at the right end: nothing to press there. */}
          <Div className="flex min-w-0 max-w-xl flex-1">{search}</Div>
          {skip}
          {create}
          <Div className="ml-auto flex shrink-0 items-center gap-1">
            {trailing}
          </Div>
        </Div>
      )}

      {online ? null : (
        <Div
          // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- the shared Div needs the role to announce it
          role="status"
          className="flex shrink-0 flex-wrap items-center gap-x-3 border-b bg-muted px-4 py-2 text-sm"
        >
          {t(hasUnsaved ? "offlineDraft" : "offline")}
          {connected ? (
            // The device is back, an answer that was lost is not.
            <Button
              type="button"
              variant="link"
              size="unset"
              onClick={() => void actions.refresh()}
            >
              {t("folder.retry")}
            </Button>
          ) : null}
        </Div>
      )}

      <Div className="flex min-h-0 flex-1">
        {narrow ? null : (
          <Div className="flex w-72 shrink-0 flex-col border-r bg-muted/20">
            {sidebar}
          </Div>
        )}
        <Div className="flex min-w-0 flex-1 flex-col">
          {tabs.length > 1 ||
          (tabs.length === 1 && (narrow || place.view !== "file")) ? (
            <OpenFiles
              files={tabs}
              active={place.view === "file" ? place.path : null}
              nameOf={nameOf}
              locale={locale}
              onOpen={(path) => go({ view: "file", path })}
              onClose={(file) =>
                isDirty(file)
                  ? setQuestion({ kind: "close", path: file.path })
                  : closeFile(file.path)
              }
            />
          ) : null}
          <Div className="flex min-h-0 flex-1 flex-col">
            <FileOpenerProvider value={opener}>
              {showPlace()}
            </FileOpenerProvider>
          </Div>
        </Div>
      </Div>

      {question?.kind === "newFile" || question?.kind === "newFolder" ? (
        <NameDialog
          title={t(
            question.kind === "newFile"
              ? "dialogs.newFile"
              : "dialogs.newFolder",
          )}
          description={t(
            isInside(question.folder, MEMORIES_PREFIX)
              ? "dialogs.intoMemories"
              : "dialogs.intoDocuments",
            {
              folder: cortexFolderName(
                question.folder,
                locale,
                names.get(question.folder),
              ),
            },
          )}
          action={t("dialogs.create")}
          initial=""
          busy={actions.busy}
          locale={locale}
          onClose={() => setQuestion(null)}
          onSubmit={(typed) => {
            const { kind, folder } = question;
            void (async (): Promise<void> => {
              const made =
                kind === "newFile"
                  ? await createNote(folder, typed)
                  : await actions.createFolder(
                      `${folder}/${typedFolderName(typed)}`,
                    );
              if (made) {
                setQuestion(null);
                if (kind === "newFolder") {
                  go({ view: "folder", path: made });
                }
              }
            })();
          }}
        />
      ) : null}
      {question?.kind === "rename" ? (
        <NameDialog
          title={t("dialogs.rename", {
            name: entryName(question.entry, locale),
          })}
          action={t("actions.rename")}
          initial={editableName(question.entry)}
          busy={actions.busy}
          locale={locale}
          onClose={() => setQuestion(null)}
          onSubmit={(typed) => {
            const { entry } = question;
            if (typed.trim() === editableName(entry)) {
              setQuestion(null);
              return;
            }
            const name = isDirEntry(entry)
              ? typedFolderName(typed)
              : typedFileName(typed);
            setQuestion(null);
            void actions.move(
              [
                {
                  from: entry.entryPath,
                  to: `${folderOf(entry.entryPath)}/${name}`,
                  name: entryName(entry, locale),
                },
              ],
              follow,
            );
          }}
        />
      ) : null}
      {question?.kind === "move" ? (
        <MoveDialog
          paths={question.entries.map(({ entryPath }) => entryPath)}
          busy={actions.busy}
          locale={locale}
          user={user}
          logger={logger}
          onClose={() => setQuestion(null)}
          onMove={(folder) => {
            const { entries } = question;
            setQuestion(null);
            void moveInto(entries, folder);
          }}
        />
      ) : null}
      {question?.kind === "delete" || question?.kind === "close" ? (
        <AlertDialog
          open
          onOpenChange={(open) => {
            if (!open) {
              setQuestion(null);
            }
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {question.kind === "close"
                  ? t("dialogs.discard", { name: nameOf(question.path) })
                  : question.entries.length === 1 && question.entries[0]
                    ? t("dialogs.delete", {
                        name: entryName(question.entries[0], locale),
                      })
                    : t("dialogs.deleteMany", {
                        count: question.entries.length,
                      })}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {t(
                  question.kind === "close"
                    ? "dialogs.discardText"
                    : question.entries.length === 1
                      ? "dialogs.deleteText"
                      : "dialogs.deleteManyText",
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            {question.kind === "delete" && question.entries.length > 1 ? (
              <Div className="flex flex-col text-sm font-medium">
                {question.entries.slice(0, NAMED_IN_QUESTION).map((entry) => (
                  <Span key={entry.entryPath} className="truncate">
                    {entryName(entry, locale)}
                  </Span>
                ))}
                {question.entries.length > NAMED_IN_QUESTION ? (
                  <Span className="font-normal text-muted-foreground">
                    {revisionsT("widget.moreFiles", {
                      count: question.entries.length - NAMED_IN_QUESTION,
                    })}
                  </Span>
                ) : null}
              </Div>
            ) : null}
            {question.kind === "delete" && question.usedIn.length > 0 ? (
              <Div className="text-sm">
                {`${readT("get.response.usedIn.content")}: ${question.usedIn.map(nameOf).join(", ")}`}
              </Div>
            ) : null}
            <AlertDialogFooter>
              <AlertDialogCancel>
                {t(
                  question.kind === "close"
                    ? "dialogs.keepEditing"
                    : "dialogs.cancel",
                )}
              </AlertDialogCancel>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  setQuestion(null);
                  if (question.kind === "close") {
                    closeFile(question.path);
                  } else {
                    void removeAll(question.entries);
                  }
                }}
              >
                {t(
                  question.kind === "close" ? "file.discard" : "actions.delete",
                )}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : null}
    </Div>
  );
}

/** The files opened so far, one click away. */
const tabId = (path: string): string => `tab:${path}`;

function OpenFiles({
  files,
  active,
  nameOf,
  locale,
  onOpen,
  onClose,
}: {
  files: readonly OpenFile[];
  active: string | null;
  nameOf: (path: string) => string;
  locale: CountryLanguage;
  onOpen: (path: string) => void;
  onClose: (file: OpenFile) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const reachable =
    files.find(({ path }) => path === active)?.path ?? files[0]?.path;
  const onKeyDown = (event: DivKeyboardEvent, file: OpenFile): void => {
    const at = files.indexOf(file);
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      const step = event.key === "ArrowRight" ? 1 : files.length - 1;
      const next = files[(at + step) % files.length];
      event.preventDefault();
      getElementById(tabId(next?.path ?? file.path))?.focus();
    } else if (event.key === "Delete") {
      event.preventDefault();
      const next = files[at + 1] ?? files[at - 1];
      if (next) {
        getElementById(tabId(next.path))?.focus();
      }
      onClose(file);
    }
  };
  return (
    <Div
      role="tablist"
      ariaLabel={t("nav.openFiles")}
      className="flex h-10 shrink-0 items-stretch overflow-x-auto border-b bg-muted/20"
    >
      {files.map((file) => {
        const isActive = file.path === active;
        const name = nameOf(file.path);
        return (
          <Div
            key={file.path}
            role="presentation"
            title={name}
            onKeyDown={(event) => onKeyDown(event, file)}
            className={cn(
              "flex shrink-0 items-center border-r text-sm",
              isActive
                ? "bg-background font-medium"
                : "text-muted-foreground hover:bg-accent/50",
            )}
          >
            <Button
              type="button"
              variant="ghost"
              size="unset"
              role="tab"
              aria-selected={isActive}
              id={tabId(file.path)}
              // One stop for the keyboard. Arrows lead on, Delete closes.
              tabIndex={file.path === reachable ? 0 : -1}
              onClick={() => onOpen(file.path)}
              className="h-full gap-2 rounded-none pl-3 pr-1 font-[inherit] hover:bg-transparent"
            >
              {isDirty(file) ? (
                <Span
                  className="h-2 w-2 rounded-full bg-primary"
                  title={t("file.unsaved")}
                />
              ) : null}
              <Span className="max-w-44 truncate">{name}</Span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="unset"
              tabIndex={-1}
              onClick={() => onClose(file)}
              aria-label={t("nav.closeFile", { name })}
              title={t("nav.closeFile", { name })}
              className="mr-1.5 h-6 w-6 text-muted-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </Div>
        );
      })}
    </Div>
  );
}
