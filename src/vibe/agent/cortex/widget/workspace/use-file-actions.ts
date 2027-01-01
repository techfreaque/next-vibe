"use client";

import { cortexDownloadUrl } from "next-vibe/agent/cortex/_shared/document-download";
import { freeName } from "next-vibe/agent/cortex/_shared/free-name";
import { readableFileName } from "next-vibe/agent/cortex/_shared/readable-file-name";
import deleteDefinitions from "next-vibe/agent/cortex/delete/definition";
import listDefinitions from "next-vibe/agent/cortex/list/definition";
import overviewDefinitions from "next-vibe/agent/cortex/list/overview/definition";
import mkdirDefinitions from "next-vibe/agent/cortex/mkdir/definition";
import moveDefinitions from "next-vibe/agent/cortex/move/definition";
import pinDefinitions from "next-vibe/agent/cortex/pin/definition";
import readDefinitions from "next-vibe/agent/cortex/read/definition";
import changesDefinitions from "next-vibe/agent/cortex/revisions/changes/definition";
import trashDefinitions from "next-vibe/agent/cortex/revisions/trash/definition";
import undoDefinitions from "next-vibe/agent/cortex/revisions/undo/definition";
import rulesDefinitions from "next-vibe/agent/cortex/rules/definition";
import saveMediaDefinitions from "next-vibe/agent/cortex/save-media/definition";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import writeDefinitions from "next-vibe/agent/cortex/write/definition";
import uploadDefinitions from "next-vibe/agent/cortex/write/upload/definition";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Kbd } from "next-vibe/ui/components/kbd";
import { ToastAction } from "next-vibe/ui/components/toast";
import { toast } from "next-vibe/ui/hooks/use-toast";
import { downloadFromUrl } from "next-vibe/ui/lib/download";
import { whileConnected } from "next-vibe/unified-ui/hooks/online-manager";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { createElement, useCallback, useMemo, useRef, useState } from "react";

import { entryName } from "./entry/entry-name";
import {
  type CortexEntry,
  folderOf,
  isDirEntry,
  isInside,
} from "./workspace-types";

export interface Move {
  from: string;
  to: string;
  /** What the person calls it. */
  name: string;
}

export interface FileActions {
  /** Something is being written right now. */
  busy: boolean;
  createFile: (
    path: string,
    content?: string,
    changeId?: string,
  ) => Promise<string | null>;
  createFolder: (path: string) => Promise<string | null>;
  /** New name in the same folder, or a new folder. */
  move: (
    moves: readonly Move[],
    /** Told at once what is at its new place, before everything is read again. */
    onMoved: (moved: readonly Move[]) => void,
  ) => Promise<void>;
  copy: (entry: CortexEntry) => Promise<string | null>;
  /** Gives back what is really gone, up to the first that failed. */
  remove: (entries: readonly CortexEntry[]) => Promise<CortexEntry[]>;
  upload: (folder: string, files: readonly File[]) => Promise<string[]>;
  keepMedia: (path: string) => Promise<string | null>;
  setPinned: (path: string, pinned: boolean) => Promise<void>;
  /** A folder comes as one zip. */
  download: (path: string, isFolder: boolean) => void;
  /** Take back the last thing done here, once. */
  undoLast: () => void;
  /** What was saved elsewhere is now the last thing done here. */
  remember: (
    changeId: string,
    names: readonly string[],
    onUndo?: () => void,
  ) => void;
  /** Take the last "done, undo" away before the next question. */
  quiet: () => void;
  /** `gone` is what was just deleted or moved away and may still be open. */
  refresh: (gone?: readonly string[]) => Promise<void>;
}

/**
 * Every change a person makes in the workspace. Each one goes through the same
 * tool the assistant uses, says what happened and offers the way back.
 */
export function useFileActions({
  locale,
  user,
  logger,
  onShowChanges,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  /** Leads to the list where every change can be undone. */
  onShowChanges: () => void;
}): FileActions {
  const [running, setRunning] = useState(0);
  const shown = useRef<{ dismiss: () => void } | null>(null);
  const last = useRef<(() => void) | null>(null);
  /** The last call reached the server. */
  const arrived = useRef(true);
  const { t } = scopedTranslation.scopedT(locale);

  const refresh = useCallback(
    async (gone: readonly string[] = []): Promise<void> => {
      const isGone = ({ responsePath }: { responsePath: string }): boolean =>
        gone.some((path) => isInside(responsePath, path));
      await Promise.all([
        ...[listDefinitions.GET, readDefinitions.GET].map((endpoint) =>
          apiClient.refetchEndpointVariants(endpoint, logger, "active", isGone),
        ),
        ...[
          overviewDefinitions.GET,
          changesDefinitions.GET,
          trashDefinitions.GET,
          rulesDefinitions.GET,
        ].map((endpoint) =>
          apiClient.refetchEndpointVariants(endpoint, logger),
        ),
      ]);
    },
    [logger],
  );

  return useMemo(() => {
    const failed = (message: string): void => {
      toast({ title: message, variant: "destructive" });
    };
    const refused = (problem: ErrorResponseType): void => {
      arrived.current = problem.noHttpResponse !== true;
      failed(arrived.current ? problem.message : t("needsConnection"));
    };
    /**
     * `nothing` is the answer when there is no connection. The work adds to
     * `gone` what it deleted or moved away.
     */
    const run = <T>(
      nothing: T,
      work: (signal: AbortSignal, gone: string[]) => Promise<T>,
    ): Promise<T> =>
      whileConnected(
        async (signal) => {
          setRunning((count) => count + 1);
          arrived.current = true;
          const gone: string[] = [];
          try {
            return await work(signal, gone);
          } finally {
            // What did not arrive changed nothing. To ask again would only
            // take away what is loaded.
            if (!signal.aborted && arrived.current) {
              await refresh(gone);
            }
            setRunning((count) => count - 1);
          }
        },
        () => {
          failed(t("needsConnection"));
          return nothing;
        },
      );

    const undo = (changeId: string, names: readonly string[]): Promise<void> =>
      run(undefined, async () => {
        const result = await apiClient.mutate(
          undoDefinitions.POST,
          logger,
          user,
          { changeId },
          undefined,
          locale,
        );
        if (result.success) {
          const [first, ...more] = names;
          toast({
            title: t("done.undone", {
              name: more.length > 0 ? `${first} +${more.length}` : first,
            }),
          });
        } else {
          toast({
            title: t("done.undoFailed"),
            description: t("done.undoFailedText"),
            variant: "destructive",
            action: createElement(
              ToastAction,
              { altText: t("nav.changes"), onClick: onShowChanges },
              t("nav.changes"),
            ),
          });
        }
      });

    const remember = (
      changeId: string,
      names: readonly string[],
      onUndo?: () => void,
    ): (() => void) => {
      const takeBack = (): void =>
        void whileConnected(
          async () => {
            last.current = null;
            shown.current?.dismiss();
            onUndo?.();
            await undo(changeId, names);
          },
          // It can still be taken back later.
          () => failed(t("needsConnection")),
        );
      last.current = takeBack;
      return takeBack;
    };

    /** Say what was done, with a button that takes all of it back. */
    const sayWithUndo = (
      title: string,
      changeId: string,
      names: readonly string[],
    ): void => {
      const takeBack = remember(changeId, names);
      shown.current = toast({
        title,
        action: createElement(
          ToastAction,
          {
            altText: `${t("done.undo")} (${t("done.undoKeys")})`,
            onClick: takeBack,
          },
          t("done.undo"),
          createElement(
            Kbd,
            {
              // Nobody has these keys on a phone.
              className: "ml-2 hidden text-xs text-muted-foreground sm:inline",
            },
            t("done.undoKeys"),
          ),
        ),
      });
    };

    /** Run one tool call per item and stop at the first refusal. */
    const each = async <T, R>(
      signal: AbortSignal,
      items: readonly T[],
      call: (item: T) => Promise<ResponseType<R>>,
    ): Promise<number> => {
      let done = 0;
      for (const item of items) {
        if (signal.aborted) {
          failed(t("needsConnection"));
          break;
        }
        const result = await call(item);
        if (!result.success) {
          refused(result);
          break;
        }
        done += 1;
      }
      if (done > 0) {
        // What was done before the connection went has to show.
        arrived.current = true;
      }
      return done;
    };

    /** What a folder holds. Null, and said, when that is not known. */
    const entriesIn = async (
      folder: string,
      signal: AbortSignal,
    ): Promise<CortexEntry[] | null> => {
      const result = await apiClient.fetch(
        listDefinitions.GET,
        logger,
        user,
        { path: folder },
        undefined,
        locale,
        { staleTime: 0, signal },
      );
      if (signal.aborted) {
        failed(t("needsConnection"));
        return null;
      }
      if (result.success) {
        return result.data.entries;
      }
      // The folder is made with its first file.
      if (
        result.errorType.errorCode === ErrorResponseTypes.NOT_FOUND.errorCode
      ) {
        return [];
      }
      refused(result);
      return null;
    };
    /** Null when the names in the folder are not known: one could be replaced. */
    const freeIn = async (
      folder: string,
      name: string,
      signal: AbortSignal,
    ): Promise<string | null> => {
      const entries = await entriesIn(folder, signal);
      return (
        entries &&
        `${folder}/${freeName(
          name,
          entries.map((entry) => entry.name),
        )}`
      );
    };

    /** A stored file gets its own bytes: deleting one keeps the other. */
    const copyFile = async (
      source: string,
      path: string,
      changeId: string,
      signal: AbortSignal,
    ): Promise<ResponseType<{ responsePath: string }>> => {
      const file = await apiClient.fetch(
        readDefinitions.GET,
        logger,
        user,
        { path: source },
        undefined,
        locale,
        { staleTime: 0, signal },
      );
      if (!file.success) {
        return file;
      }
      return file.data.mediaPreview
        ? apiClient.mutate(
            saveMediaDefinitions.POST,
            logger,
            user,
            { source, path, changeId },
            undefined,
            locale,
          )
        : apiClient.mutate(
            writeDefinitions.POST,
            logger,
            user,
            {
              path,
              content: file.data.content,
              createParents: true,
              changeId,
            },
            undefined,
            locale,
          );
    };
    const filesUnder = async (
      entry: CortexEntry,
      signal: AbortSignal,
    ): Promise<string[] | null> => {
      if (!isDirEntry(entry)) {
        return [entry.entryPath];
      }
      const entries = await entriesIn(entry.entryPath, signal);
      const below =
        entries &&
        (await Promise.all(entries.map((one) => filesUnder(one, signal))));
      return below?.every((paths) => paths !== null) ? below.flat() : null;
    };

    return {
      undoLast: () => last.current?.(),
      remember,
      quiet: () => shown.current?.dismiss(),
      busy: running > 0,
      refresh,
      createFile: (path, content = "", changeId) =>
        run(null, async (signal) => {
          const folder = folderOf(path);
          const free = await freeIn(
            folder,
            path.slice(folder.length + 1),
            signal,
          );
          if (free === null) {
            return null;
          }
          const result = await apiClient.mutate(
            writeDefinitions.POST,
            logger,
            user,
            { path: free, content, createParents: true, changeId },
            undefined,
            locale,
          );
          if (!result.success) {
            refused(result);
            return null;
          }
          return result.data.responsePath;
        }),
      createFolder: (path) =>
        run(null, async () => {
          const result = await apiClient.mutate(
            mkdirDefinitions.POST,
            logger,
            user,
            { path, createParents: true },
            undefined,
            locale,
          );
          if (!result.success) {
            refused(result);
            return null;
          }
          return result.data.responsePath;
        }),
      move: (moves, onMoved) =>
        run(undefined, async (signal, gone) => {
          const changeId = crypto.randomUUID();
          const done = await each(signal, moves, ({ from, to }) =>
            apiClient.mutate(
              moveDefinitions.POST,
              logger,
              user,
              { from, to, changeId },
              undefined,
              locale,
            ),
          );
          const moved = moves.slice(0, done);
          gone.push(...moved.map(({ from }) => from));
          const [first] = moved;
          if (first) {
            onMoved(moved);
            sayWithUndo(
              folderOf(first.from) === folderOf(first.to)
                ? t("done.renamed")
                : t("done.moved", { count: done }),
              changeId,
              moved.map(({ name }) => name),
            );
          }
        }),
      copy: (entry) =>
        run(null, async (signal) => {
          const source = entry.entryPath;
          const target = await freeIn(folderOf(source), entry.name, signal);
          const files = target && (await filesUnder(entry, signal));
          if (!target || !files) {
            return null;
          }
          const changeId = crypto.randomUUID();
          if (files.length === 0) {
            const folder = await apiClient.mutate(
              mkdirDefinitions.POST,
              logger,
              user,
              { path: target, createParents: true },
              undefined,
              locale,
            );
            if (!folder.success) {
              refused(folder);
              return null;
            }
            return target;
          }
          const done = await each(signal, files, (path) =>
            copyFile(
              path,
              `${target}${path.slice(source.length)}`,
              changeId,
              signal,
            ),
          );
          if (done > 0) {
            sayWithUndo(
              t("done.copied", { name: entryName(entry, locale) }),
              changeId,
              [entryName(entry, locale)],
            );
          }
          return done === files.length ? target : null;
        }),
      remove: (entries) =>
        run([], async (signal, gone) => {
          const changeId = crypto.randomUUID();
          const done = await each(signal, entries, (entry) =>
            apiClient.mutate(
              deleteDefinitions.DELETE,
              logger,
              user,
              {
                path: entry.entryPath,
                recursive: isDirEntry(entry),
                changeId,
              },
              undefined,
              locale,
            ),
          );
          const removed = entries.slice(0, done);
          gone.push(...removed.map(({ entryPath }) => entryPath));
          const [first] = removed;
          if (first) {
            sayWithUndo(
              done === 1
                ? t("done.deleted", { name: entryName(first, locale) })
                : t("done.deletedMany", { count: done }),
              changeId,
              removed.map((entry) => entryName(entry, locale)),
            );
          }
          return removed;
        }),
      upload: (folder, files) =>
        run([], async (signal) => {
          const paths: string[] = [];
          const changeId = crypto.randomUUID();
          const done = await each(signal, files, async (file) => {
            const result = await apiClient.mutate(
              uploadDefinitions.POST,
              logger,
              user,
              { folder, file, changeId },
              undefined,
              locale,
            );
            if (result.success) {
              paths.push(result.data.responsePath);
            }
            return result;
          });
          if (done > 0) {
            sayWithUndo(
              t("done.uploaded", { count: done }),
              changeId,
              files.slice(0, done).map(({ name }) => name),
            );
          }
          return paths;
        }),
      keepMedia: (path) =>
        run(null, async () => {
          const changeId = crypto.randomUUID();
          const result = await apiClient.mutate(
            saveMediaDefinitions.POST,
            logger,
            user,
            { source: path, changeId },
            undefined,
            locale,
          );
          if (!result.success) {
            refused(result);
            return null;
          }
          sayWithUndo(t("done.kept"), changeId, [
            readableFileName(result.data.responsePath, locale),
          ]);
          return result.data.responsePath;
        }),
      setPinned: (path, pinned) =>
        run(undefined, async () => {
          const result = await apiClient.mutate(
            pinDefinitions.POST,
            logger,
            user,
            { path, pinned },
            undefined,
            locale,
          );
          if (result.success) {
            toast({ title: t(pinned ? "done.pinned" : "done.unpinned") });
          } else {
            refused(result);
          }
        }),
      download: (path, isFolder) =>
        downloadFromUrl(
          `${path.split("/").at(-1) ?? path}${isFolder ? ".zip" : ""}`,
          cortexDownloadUrl("", locale, path),
        ),
    };
  }, [running, refresh, t, logger, user, locale, onShowChanges]);
}
