"use client";

import {
  cortexFolderName,
  DOCUMENTS_PREFIX,
  MEMORIES_PREFIX,
  NATIVE_WRITABLE_PREFIXES,
} from "next-vibe/agent/cortex/_shared/roots";
import listDefinitions from "next-vibe/agent/cortex/list/definition";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Input } from "next-vibe/ui/components/input";
import { Span } from "next-vibe/ui/components/span";
import { useIsOnline } from "next-vibe/unified-ui/hooks/online-manager";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, useMemo, useState } from "react";

import { Breadcrumbs } from "./breadcrumbs";
import { EntryIcon } from "./entry/entry-icon";
import { entryName } from "./entry/entry-name";
import { folderOf, isDirEntry, isInside, ROOT_PATH } from "./workspace-types";

/** Why the button below cannot be pressed. */
function NeedsLine({ text }: { text: string }): JSX.Element {
  return (
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- the shared Span needs the role to announce it
    <Span role="status" className="text-sm text-muted-foreground">
      {text}
    </Span>
  );
}

/** One line of text for a new file, a new folder or a new name. */
export function NameDialog({
  title,
  description,
  action,
  initial,
  busy,
  locale,
  onSubmit,
  onClose,
}: {
  title: string;
  description?: string;
  action: string;
  initial: string;
  busy: boolean;
  locale: CountryLanguage;
  onSubmit: (name: string) => void;
  onClose: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [name, setName] = useState(initial);
  const connected = useIsOnline();
  const ready =
    name.trim() !== "" && name.trim() !== initial && !busy && connected;
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className={description ? undefined : "sr-only"}>
            {description ?? title}
          </DialogDescription>
        </DialogHeader>
        <Input
          type="text"
          value={name}
          aria-label={t("dialogs.name")}
          placeholder={t("dialogs.name")}
          onChangeText={setName}
          onKeyDown={(event) => {
            if (event.key === "Enter" && ready) {
              event.preventDefault();
              onSubmit(name);
            }
          }}
        />
        {connected ? null : <NeedsLine text={t("needsConnection")} />}
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={onClose}>
            {t("dialogs.cancel")}
          </Button>
          <Button
            type="button"
            disabled={!ready}
            onClick={() => onSubmit(name)}
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {action}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Walk through the person's own folders and choose one. */
export function MoveDialog({
  paths,
  busy,
  locale,
  user,
  logger,
  onMove,
  onClose,
}: {
  paths: readonly string[];
  busy: boolean;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  onMove: (folder: string) => void;
  onClose: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const connected = useIsOnline();
  const from = folderOf(paths[0] ?? DOCUMENTS_PREFIX);
  // One level up stand the folders next to this one.
  const [folder, setFolder] = useState(
    folderOf(from) === ROOT_PATH ? from : folderOf(from),
  );
  const list = useEndpoint(
    listDefinitions,
    useMemo(() => ({ read: { initialState: { path: folder } } }), [folder]),
    logger,
    user,
  );
  const folders =
    folder === ROOT_PATH
      ? NATIVE_WRITABLE_PREFIXES.map((path) => ({
          path,
          name: cortexFolderName(path, locale),
        }))
      : (list.read?.data?.entries ?? [])
          .filter(
            (entry) =>
              isDirEntry(entry) &&
              !paths.some((path) => isInside(entry.entryPath, path)),
          )
          .map((entry) => ({
            path: entry.entryPath,
            name: entryName(entry, locale),
          }));
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("dialogs.moveTitle")}</DialogTitle>
          <DialogDescription>
            {folder.startsWith(MEMORIES_PREFIX)
              ? t("dialogs.moveToMemories")
              : t("dialogs.moveToDocuments")}
          </DialogDescription>
        </DialogHeader>
        <Breadcrumbs path={folder} locale={locale} onOpen={setFolder} />
        <Div className="h-64 overflow-y-auto rounded-md border p-1">
          {folder !== ROOT_PATH && !list.read?.data ? (
            <Div className="flex justify-center py-8 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
            </Div>
          ) : folders.length === 0 ? (
            <Div className="px-3 py-8 text-center text-sm text-muted-foreground">
              {t("dialogs.noFolders")}
            </Div>
          ) : (
            folders.map(({ path, name }) => (
              <Button
                key={path}
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setFolder(path)}
                className="w-full justify-start gap-2 px-2 font-normal"
              >
                <EntryIcon path={path} isFolder />
                <Span className="min-w-0 flex-1 truncate text-left">
                  {name}
                </Span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Button>
            ))
          )}
        </Div>
        {connected ? null : <NeedsLine text={t("needsConnection")} />}
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={onClose}>
            {t("dialogs.cancel")}
          </Button>
          <Button
            type="button"
            disabled={
              folder === ROOT_PATH || folder === from || busy || !connected
            }
            onClick={() => onMove(folder)}
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {t("dialogs.moveHere")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
