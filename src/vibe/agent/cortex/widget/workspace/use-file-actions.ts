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
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Kbd } from "next-vibe/ui/components/kbd";
import { ToastAction } from "next-vibe/ui/components/toast";
import { toast } from "next-vibe/ui/hooks/use-toast";
import { downloadFromUrl } from "next-vibe/ui/lib/download";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { createElement, useCallback, useMemo, useRef, useState } from "react";

import { entryName } from "./entry/entry-name";
import { type CortexEntry, folderOf, isDirEntry } from "./workspace-types";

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
  refresh: () => Promise<void>;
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
  const { t } = scopedTranslation.scopedT(locale);

  const refresh = useCallback(async (): Promise<void> => {
    await Promise.all(
      [
        listDefinitions.GET,
        overviewDefinitions.GET,
        readDefinitions.GET,
        changesDefinitions.GET,
        trashDefinitions.GET,
        rulesDefinitions.GET,
      ].map((endpoint) => apiClient.refetchEndpointVariants(endpoint, logger)),
    );
  }, [logger]);

  return useMemo(() => {
    const failed = (message: string): void => {
      toast({ title: message, variant: "destructive" });
    };
    const run = async <T>(work: () => Promise<T>): Promise<T> => {
      setRunning((count) => count + 1);
      try {
        return await work();
      } finally {
        await refresh();
        setRunning((count) => count - 1);
      }
    };

    const undo = (changeId: string, names: readonly string[]): Promise<void> =>
      run(async () => {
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
      const takeBack = (): void => {
        last.current = null;
        shown.current?.dismiss();
        onUndo?.();
        void undo(changeId, names);
      };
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
      items: readonly T[],
      call: (item: T) => Promise<ResponseType<R>>,
    ): Promise<number> => {
      let done = 0;
      for (const item of items) {
        const result = await call(item);
        if (!result.success) {
          failed(result.message);
          break;
        }
        done += 1;
      }
      return done;
    };

    const entriesIn = async (folder: string): Promise<CortexEntry[]> => {
      const result = await apiClient.fetch(
        listDefinitions.GET,
        logger,
        user,
        { path: folder },
        undefined,
        locale,
        { staleTime: 0 },
      );
      return result.success ? result.data.entries : [];
    };
    const freeIn = async (folder: string, name: string): Promise<string> =>
      `${folder}/${freeName(
        name,
        (await entriesIn(folder)).map((entry) => entry.name),
      )}`;

    /** A stored file gets its own bytes: deleting one keeps the other. */
    const copyFile = async (
      source: string,
      path: string,
      changeId: string,
    ): Promise<ResponseType<{ responsePath: string }>> => {
      const file = await apiClient.fetch(
        readDefinitions.GET,
        logger,
        user,
        { path: source },
        undefined,
        locale,
        { staleTime: 0 },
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
    const filesUnder = async (entry: CortexEntry): Promise<string[]> =>
      isDirEntry(entry)
        ? (
            await Promise.all(
              (await entriesIn(entry.entryPath)).map(filesUnder),
            )
          ).flat()
        : [entry.entryPath];

    return {
      undoLast: () => last.current?.(),
      remember,
      quiet: () => shown.current?.dismiss(),
      busy: running > 0,
      refresh,
      createFile: (path, content = "", changeId) =>
        run(async () => {
          const folder = folderOf(path);
          const free = await freeIn(folder, path.slice(folder.length + 1));
          const result = await apiClient.mutate(
            writeDefinitions.POST,
            logger,
            user,
            { path: free, content, createParents: true, changeId },
            undefined,
            locale,
          );
          if (!result.success) {
            failed(result.message);
            return null;
          }
          return result.data.responsePath;
        }),
      createFolder: (path) =>
        run(async () => {
          const result = await apiClient.mutate(
            mkdirDefinitions.POST,
            logger,
            user,
            { path, createParents: true },
            undefined,
            locale,
          );
          if (!result.success) {
            failed(result.message);
            return null;
          }
          return result.data.responsePath;
        }),
      move: (moves, onMoved) =>
        run(async () => {
          const changeId = crypto.randomUUID();
          const done = await each(moves, ({ from, to }) =>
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
        run(async () => {
          const source = entry.entryPath;
          const target = await freeIn(folderOf(source), entry.name);
          const changeId = crypto.randomUUID();
          const files = await filesUnder(entry);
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
              failed(folder.message);
              return null;
            }
            return target;
          }
          const done = await each(files, (path) =>
            copyFile(path, `${target}${path.slice(source.length)}`, changeId),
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
        run(async () => {
          const changeId = crypto.randomUUID();
          const done = await each(entries, (entry) =>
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
          const [first] = entries;
          if (done > 0 && first) {
            sayWithUndo(
              done === 1
                ? t("done.deleted", { name: entryName(first, locale) })
                : t("done.deletedMany", { count: done }),
              changeId,
              entries.slice(0, done).map((entry) => entryName(entry, locale)),
            );
          }
          return entries.slice(0, done);
        }),
      upload: (folder, files) =>
        run(async () => {
          const paths: string[] = [];
          const changeId = crypto.randomUUID();
          const done = await each(files, async (file) => {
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
        run(async () => {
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
            failed(result.message);
            return null;
          }
          sayWithUndo(t("done.kept"), changeId, [
            readableFileName(result.data.responsePath, locale),
          ]);
          return result.data.responsePath;
        }),
      setPinned: (path, pinned) =>
        run(async () => {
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
            failed(result.message);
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
