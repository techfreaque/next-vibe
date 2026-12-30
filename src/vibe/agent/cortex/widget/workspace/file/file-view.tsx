"use client";

import { isAutomaticMediaFile } from "next-vibe/agent/cortex/_shared/cortex-nav";
import { DomainEnrichment } from "next-vibe/agent/cortex/_shared/domain-enrichment";
import { CortexMediaPreview } from "next-vibe/agent/cortex/_shared/media-preview";
import { readableFileName } from "next-vibe/agent/cortex/_shared/readable-file-name";
import { isOwnCortexPath } from "next-vibe/agent/cortex/_shared/roots";
import { besideMedia } from "next-vibe/agent/cortex/_shared/text-utils";
import { DREAM_LOG } from "next-vibe/agent/cortex/dream/paths";
import readDefinitions, {
  type CortexReadResponseOutput,
} from "next-vibe/agent/cortex/read/definition";
import { scopedTranslation as readTranslation } from "next-vibe/agent/cortex/read/i18n";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div, type DivRefObject } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { ExternalLink } from "next-vibe/ui/components/icons/ExternalLink";
import { History } from "next-vibe/ui/components/icons/History";
import { Info } from "next-vibe/ui/components/icons/Info";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Lock } from "next-vibe/ui/components/icons/Lock";
import { Pencil } from "next-vibe/ui/components/icons/Pencil";
import { X } from "next-vibe/ui/components/icons/X";
import { Sheet, SheetContent, SheetTitle } from "next-vibe/ui/components/sheet";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import { H3, P } from "next-vibe/ui/components/typography";
import { useResizeObserver } from "next-vibe/ui/hooks/use-resize-observer";
import { getElementById } from "next-vibe/ui/lib/dom";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useIsOnline } from "next-vibe/unified-ui/hooks/online-manager";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import {
  type JSX,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Breadcrumbs } from "../breadcrumbs";
import { EntryBadges } from "../entry/entry-badges";
import { type EntryAction, EntryMenu } from "../entry/entry-menu";
import { bothEnds, entryName, folderLabel } from "../entry/entry-name";
import { Origin } from "../entry/entry-origin";
import { FileRow } from "../entry/file-row";
import { realHref } from "../entry/real-href";
import { HistoryPanel, VersionDetail } from "../history/history-panel";
import { NightDetails } from "../overview/night-details";
import { PlaceTitle } from "../place-title";
import {
  type CortexEntry,
  folderOf,
  type OpenFile,
  type Place,
  type SaveState,
  similarPaths,
} from "../workspace-types";
import {
  canEditFormatted,
  FileEditor,
  FileText,
  isNote,
  splitHeader,
} from "./file-content";
import { FileDetails } from "./file-details";
import { FileLinks } from "./file-links";

/** More does not fit into a heading of three lines. */
const LONG_NAME = 110;

type Panel = "details" | "history";

/** Neighbours below the text. The folder shows all. */
const SHOWN_SIBLINGS = 5;
const SHOWN_ON_PHONE = 3;

/** Those before and after it by name, not the first of the folder. */
function nextTo(
  path: string,
  siblings: readonly CortexEntry[],
  shown: number,
): CortexEntry[] {
  const sorted = siblings.toSorted((a, b) =>
    a.entryPath < b.entryPath ? -1 : 1,
  );
  const at = sorted.filter(({ entryPath }) => entryPath < path).length;
  const from = Math.max(
    0,
    Math.min(at - Math.floor(shown / 2), sorted.length - shown),
  );
  return sorted.slice(from, from + shown);
}

export function FileView({
  file,
  title,
  titleId,
  startInEdit,
  names,
  paths,
  siblings,
  wide,
  narrow,
  aside,
  save,
  locale,
  user,
  logger,
  onDraft,
  onSave,
  onRealPath,
  onOpenFile,
  onOpenFolder,
  onOpenReal,
  onOpenPlace,
  onAction,
  onAside,
}: {
  file: OpenFile;
  /** Real name where the list knows it. */
  title: string | undefined;
  titleId: string;
  /** Opened to be corrected. */
  startInEdit: boolean;
  names: ReadonlyMap<string, string>;
  /** Every file of the person: offered when this one is not there. */
  paths: readonly string[];
  /** The other files of its folder. */
  siblings: readonly CortexEntry[];
  /** Room for a panel beside the text. */
  wide: boolean;
  narrow: boolean;
  /** Beside the text stands what the file is, until the person closes that. */
  aside: boolean;
  save: SaveState;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  onDraft: (path: string, draft: string | undefined, base?: string) => void;
  onSave: (path: string) => void;
  /** The file was asked for by a name close to its own. */
  onRealPath: (asked: string, real: string) => void;
  onOpenFile: (path: string) => void;
  onOpenFolder: (folder: string) => void;
  onOpenReal: (href: string) => void;
  onOpenPlace: (place: Place) => void;
  onAction: (action: EntryAction, entry: CortexEntry) => void;
  onAside: (open: boolean) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: readT } = readTranslation.scopedT(locale);
  const { path, draft } = file;
  const read = useEndpoint(
    readDefinitions,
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
  ).read;
  const data = read?.data;
  const response = read?.response;
  const connected = useIsOnline();
  /** Nothing can be done with a file that is not there. */
  const isMissing = !data && response?.success === false;
  const realPath = data?.responsePath;
  const wrongPath = realPath !== undefined && realPath !== path;
  useEffect(() => {
    if (wrongPath) {
      onRealPath(path, realPath);
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- the callback is new on every render, the path is not
  }, [wrongPath, path, realPath]);
  const [wantsEdit, setEditing] = useState<boolean | null>(
    startInEdit ? true : null,
  );
  const [asText, setAsText] = useState(false);
  const isNight = path.startsWith(`${DREAM_LOG}/`);
  const beside = wide && aside && !isNight ? "details" : null;
  // What was opened beside the text does not become a sheet over it.
  const [chosen, setChosen] = useState<{ panel: Panel | null; wide: boolean }>({
    panel: beside,
    wide,
  });
  const panel = chosen.wide === wide ? chosen.panel : beside;
  const setPanel = (next: Panel | null): void => {
    setChosen({ panel: next, wide });
    if (wide) {
      onAside(next !== null);
    }
  };
  /** The stored version looked at in the history. */
  const [version, setVersion] = useState<string | null>(null);
  const compared = wide && panel === "history" ? version : null;
  const header = useRef<DivRefObject | null>(null);
  const { height: headerHeight } = useResizeObserver(header);
  const [rest, setRest] = useState<{ after: Date; text: string } | null>(null);
  const [loadingRest, setLoadingRest] = useState(false);

  const stored = data?.content ?? "";
  const content = draft ?? stored;
  const media = data?.mediaPreview;
  const isMedia = media !== undefined && !/\.md$/i.test(path);
  const isTable = /\.csv$/i.test(path);
  const editable =
    data !== undefined && !data.readonly && !data.truncated && !isMedia;
  const isUnsaved = draft !== undefined;
  const editId = `edit:${path}`;
  // An empty new file is there to be written.
  const editing = wantsEdit ?? (isUnsaved || (editable && stored === ""));
  // Somebody else saved this file while the person was writing.
  const conflict =
    isUnsaved &&
    data !== undefined &&
    file.base !== undefined &&
    file.base !== stored;
  // A save ends the writing: the text stands there as it was saved.
  const isSaved = save.status === "saved" && !isUnsaved;
  const wasSaved = useRef(isSaved);
  useEffect(() => {
    if (isSaved && !wasSaved.current) {
      setEditing(false);
      requestAnimationFrame(() => getElementById(editId)?.focus());
    }
    wasSaved.current = isSaved;
  }, [isSaved, editId]);
  const formatted =
    isNote(path) && !asText && canEditFormatted(splitHeader(stored)[1]);
  // A chat's own picture or sound: all there is to it is the file and its chat.
  const fromChat = media !== undefined && isAutomaticMediaFile(path);
  const original =
    realHref(path) ??
    (isOwnCortexPath(path) ? null : realHref(data?.links?.[0]?.path ?? ""));

  const entry: CortexEntry = {
    name: path.split("/").at(-1) ?? path,
    entryPath: data?.responsePath ?? path,
    title,
    nodeType: "file",
    size: data?.size ?? null,
    updatedAt: data?.updatedAt,
    lastChange: data?.lastChange,
    protectionMode: data?.protectionMode,
    pinned: data?.pinned,
    pinFits: data?.pinFits,
  };
  const name = entryName(entry, locale);

  const showRest = async (): Promise<void> => {
    if (!data?.page?.next) {
      return;
    }
    setLoadingRest(true);
    let next: NonNullable<typeof data.page>["next"] | undefined =
      data.page.next;
    let text = "";
    while (next) {
      const page: ResponseType<CortexReadResponseOutput> =
        await apiClient.fetch(
          readDefinitions.GET,
          logger,
          user,
          { path, ...next },
          undefined,
          locale,
        );
      if (!page.success) {
        break;
      }
      text += `\n${page.data.content}`;
      next = page.data.page?.next;
    }
    setRest({ after: data.updatedAt, text });
    setLoadingRest(false);
  };
  const whole =
    rest && data && rest.after === data.updatedAt
      ? `${stored}${rest.text}`
      : null;

  const panelContent: ReactNode =
    panel === "history" ? (
      <HistoryPanel
        key={path}
        locale={locale}
        user={user}
        logger={logger}
        path={path}
        isDirty={isUnsaved}
        selected={version}
        onSelect={setVersion}
        inline={!wide}
      />
    ) : panel === "details" && data ? (
      <Div className="h-full overflow-y-auto">
        <FileDetails
          file={data}
          content={content}
          hasDraft={isUnsaved}
          locale={locale}
          user={user}
          logger={logger}
          onCopyPath={() => onAction("copyPath", entry)}
        />
      </Div>
    ) : null;

  const status = conflict ? null : save.status === "saving" ? (
    <Span className="flex items-center gap-1.5">
      <Loader2 className="h-3.5 w-3.5 animate-spin" />
      {t("file.saving")}
    </Span>
  ) : isUnsaved ? (
    t("file.unsaved")
  ) : save.status === "saved" ? (
    <Span className="flex items-center gap-1.5">
      <Check className="h-3.5 w-3.5" />
      {t("file.saved")}
    </Span>
  ) : null;

  const panelTitle = t(panel === "history" ? "file.history" : "file.details");
  const toggle = (which: Panel): void =>
    setPanel(panel === which ? null : which);

  return (
    <Div className="h-full overflow-y-auto [container-type:size]">
      <Div className="flex gap-10 px-4 sm:px-8">
        <Div
          className={cn(
            "flex min-w-0 flex-1 flex-col pb-10",
            isMedia || isTable ? "max-w-5xl" : "max-w-3xl",
          )}
        >
          <Div ref={header} className="sticky top-0 z-20">
            <Div className="flex flex-col gap-1 border-b bg-background pb-3 pt-3 sm:pt-6">
              {/* On a phone the way back stands above. */}
              {narrow ? null : (
                <Breadcrumbs
                  path={folderOf(path)}
                  locale={locale}
                  names={names}
                  onOpen={onOpenFolder}
                />
              )}
              <Div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <PlaceTitle
                  id={titleId}
                  className={cn("flex-1", narrow && "basis-full")}
                >
                  {name}
                </PlaceTitle>
                <Div className="flex shrink-0 items-center gap-1">
                  {original ? (
                    <Button
                      type="button"
                      size="sm"
                      variant={
                        isAutomaticMediaFile(path) ? "outline" : "default"
                      }
                      onClick={() => onOpenReal(original)}
                    >
                      <ExternalLink className="h-4 w-4" />
                      {t(
                        original.startsWith("/threads/")
                          ? "file.openChat"
                          : "file.openSkill",
                      )}
                    </Button>
                  ) : null}
                  {isAutomaticMediaFile(path) ? (
                    <Button
                      type="button"
                      size="sm"
                      disabled={!connected}
                      title={connected ? undefined : t("needsConnection")}
                      onClick={() => onAction("keep", entry)}
                    >
                      {t("actions.keep")}
                    </Button>
                  ) : null}
                  {compared && !isUnsaved ? null : editable &&
                    editing &&
                    !isUnsaved ? (
                    // Nothing waits: what is written is saved.
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setEditing(false)}
                    >
                      <Check className="h-4 w-4" />
                      {t("file.done")}
                    </Button>
                  ) : editable && editing ? (
                    <>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          onDraft(path, undefined);
                          setEditing(false);
                        }}
                      >
                        {t("file.discard")}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        disabled={
                          save.status === "saving" || conflict || !connected
                        }
                        onClick={() => onSave(path)}
                        title={
                          connected ? t("done.saveKeys") : t("needsConnection")
                        }
                      >
                        {t("file.save")}
                      </Button>
                    </>
                  ) : editable && !isNight ? (
                    <Button
                      id={editId}
                      type="button"
                      size="sm"
                      variant={original ? "outline" : "default"}
                      disabled={!connected}
                      title={connected ? undefined : t("needsConnection")}
                      onClick={() => setEditing(true)}
                    >
                      <Pencil className="h-4 w-4" />
                      {t("file.edit")}
                    </Button>
                  ) : null}
                  {/* What chats make has no versions. */}
                  {isOwnCortexPath(path) && !isMissing ? (
                    <PanelButton
                      label={t("file.history")}
                      pressed={panel === "history"}
                      onClick={() => toggle("history")}
                    >
                      <History className="h-4 w-4" />
                    </PanelButton>
                  ) : null}
                  {isMissing ? null : (
                    <PanelButton
                      label={t("file.details")}
                      pressed={panel === "details"}
                      onClick={() => toggle("details")}
                    >
                      <Info className="h-4 w-4" />
                    </PanelButton>
                  )}
                  {data && !isMedia && !fromChat && !narrow ? (
                    <PanelButton
                      label={t("file.copyText")}
                      pressed={false}
                      onClick={() => onAction("copyText", entry)}
                    >
                      <Copy className="h-4 w-4" />
                    </PanelButton>
                  ) : null}
                  {isMissing ? null : (
                    <EntryMenu
                      entry={entry}
                      name={name}
                      locale={locale}
                      onAction={onAction}
                      // A night asks to be read and answered.
                      onEdit={
                        isNight && editable && !editing
                          ? () => setEditing(true)
                          : undefined
                      }
                    />
                  )}
                </Div>
              </Div>
              {data ? (
                <Div className="flex min-h-5 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <Origin
                    lastChange={data.lastChange}
                    updatedAt={data.updatedAt}
                    locale={locale}
                    linked
                  />
                  <EntryBadges
                    pinned={data.pinned}
                    fits={data.pinFits !== false}
                    protectionMode={data.protectionMode}
                    locale={locale}
                  />
                  {data.readonly ? (
                    <Span
                      className="flex items-center gap-1"
                      title={t("file.readOnlyHint")}
                    >
                      <Lock className="h-3 w-3" />
                      {t("file.readOnly")}
                    </Span>
                  ) : null}
                  {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- the shared Span needs the role to announce saving */}
                  <Span role="status" className="font-medium text-foreground">
                    {status}
                  </Span>
                  {editing &&
                  isNote(path) &&
                  canEditFormatted(splitHeader(stored)[1]) ? (
                    <Button
                      type="button"
                      variant="link"
                      size="unset"
                      className="ml-auto text-xs"
                      onClick={() => setAsText((before) => !before)}
                    >
                      {t(asText ? "file.asFormatted" : "file.asText")}
                    </Button>
                  ) : null}
                </Div>
              ) : null}
            </Div>
          </Div>

          {save.status === "error" ? (
            <Notice tone="problem">
              {t("file.saveFailed", { message: save.message })}
            </Notice>
          ) : null}
          {conflict && data ? (
            <Notice tone="problem">
              <Span className="min-w-0 flex-1">{t("file.conflict")}</Span>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setPanel("history")}
              >
                {t("file.conflictShow")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => onDraft(path, undefined)}
              >
                {t("file.conflictTake")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => onDraft(path, draft, stored)}
              >
                {t("file.conflictKeep")}
              </Button>
            </Notice>
          ) : null}
          {data?.note &&
          (data.pinned === undefined || data.pinFits === false) ? (
            <Notice>{data.note}</Notice>
          ) : null}

          <Div className="pt-5">
            {!data ? (
              response?.success === false || !connected ? (
                <MissingFile
                  message={
                    response?.success !== false
                      ? t("waits")
                      : response.errorType.errorCode ===
                          ErrorResponseTypes.NOT_FOUND.errorCode
                        ? null
                        : t("search.failedText")
                  }
                  onRetry={
                    response?.success === false
                      ? () =>
                          void apiClient.refetchEndpointVariants(
                            readDefinitions.GET,
                            logger,
                          )
                      : undefined
                  }
                  similar={similarPaths(path, paths, locale)}
                  locale={locale}
                  onOpenFile={onOpenFile}
                  onOpenFolder={() => onOpenFolder(folderOf(path))}
                  onOpenPlace={onOpenPlace}
                />
              ) : (
                <Div className="flex flex-col gap-3">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </Div>
              )
            ) : compared ? (
              <Div className="flex flex-col gap-3">
                <Button
                  type="button"
                  variant="link"
                  size="unset"
                  className="self-start text-sm"
                  onClick={() => setVersion(null)}
                >
                  {t("history.toFile")}
                </Button>
                <VersionDetail
                  key={compared}
                  locale={locale}
                  user={user}
                  logger={logger}
                  revisionId={compared}
                  isDirty={isUnsaved}
                />
              </Div>
            ) : (
              <Div className="flex flex-col gap-6">
                {media ? (
                  <CortexMediaPreview
                    key={media.url}
                    media={media}
                    name={name}
                    path={path}
                  />
                ) : null}
                {fromChat && name.length > LONG_NAME ? (
                  // The words it was made with, cut in the heading.
                  <P className="m-0 text-sm text-muted-foreground [overflow-wrap:anywhere]">
                    {name}
                  </P>
                ) : null}
                {isMedia || fromChat ? null : editing && editable ? (
                  <FileEditor
                    // Another editor starts from the text as it is then.
                    key={`${path}:${formatted ? "formatted" : "text"}`}
                    path={path}
                    title={name}
                    focus={wantsEdit === true || stored === ""}
                    below={headerHeight}
                    content={content}
                    asText={!formatted}
                    locale={locale}
                    onChange={(next) => {
                      // Also when all of it is deleted again.
                      setEditing(true);
                      onDraft(
                        path,
                        next === stored ? undefined : next,
                        file.base ?? stored,
                      );
                    }}
                  />
                ) : media &&
                  besideMedia(content) === "" ? null : content.trim() === "" ? (
                  <Div className="text-sm text-muted-foreground">
                    {readT("get.emptyFile")}
                  </Div>
                ) : (
                  <FileText
                    path={path}
                    title={name}
                    content={media ? besideMedia(content) : (whole ?? content)}
                    locale={locale}
                  />
                )}
                {data.page?.next && whole === null ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={loadingRest}
                    onClick={() => void showRest()}
                    className="self-start"
                  >
                    {loadingRest ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : null}
                    {t("file.showRest")}
                  </Button>
                ) : null}
                {isOwnCortexPath(path) ? (
                  <FileLinks
                    file={data}
                    locale={locale}
                    onOpenFile={onOpenFile}
                  />
                ) : null}
                {isOwnCortexPath(path) ? null : (
                  <DomainEnrichment responsePath={data.responsePath} />
                )}
                {isNight ? (
                  <NightDetails
                    path={path}
                    locale={locale}
                    user={user}
                    logger={logger}
                  />
                ) : null}
                {siblings.length > 0 ? (
                  <Div className="mt-4 flex flex-col gap-1 border-t pt-4">
                    <H3 className="m-0 text-sm font-medium text-muted-foreground">
                      {t("file.siblings", {
                        folder: folderLabel(folderOf(path), locale, names),
                      })}
                    </H3>
                    {nextTo(
                      path,
                      siblings,
                      narrow ? SHOWN_ON_PHONE : SHOWN_SIBLINGS,
                    ).map((sibling) => (
                      <FileRow
                        key={sibling.entryPath}
                        // A phone has room for the name alone.
                        file={{
                          ...(!narrow && sibling),
                          path: sibling.entryPath,
                        }}
                        name={
                          narrow
                            ? bothEnds(entryName(sibling, locale))
                            : entryName(sibling, locale)
                        }
                        quiet
                        locale={locale}
                        onOpen={onOpenFile}
                      />
                    ))}
                  </Div>
                ) : null}
              </Div>
            )}
          </Div>
        </Div>
        {wide ? (
          panelContent ? (
            <Div className="sticky top-0 flex max-h-[100cqh] w-80 shrink-0 @[88rem]:w-96 flex-col self-start py-6">
              <Div className="flex min-h-0 flex-col rounded-lg border">
                <Div className="flex h-10 shrink-0 items-center justify-between border-b pl-4 pr-2">
                  <Span className="text-sm font-medium">{panelTitle}</Span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="unset"
                    className="h-7 w-7 text-muted-foreground"
                    aria-label={t("nav.closeFile", { name: panelTitle })}
                    title={t("nav.closeFile", { name: panelTitle })}
                    onClick={() => setPanel(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </Div>
                <Div className="min-h-0 flex-1 overflow-y-auto">
                  {panelContent}
                </Div>
              </Div>
            </Div>
          ) : null
        ) : (
          <Sheet
            open={panelContent !== null}
            onOpenChange={(open) => {
              if (!open) {
                setPanel(null);
              }
            }}
          >
            <SheetContent
              side="right"
              className="flex w-full flex-col gap-0 p-0 sm:max-w-md"
            >
              <SheetTitle className="flex min-h-14 shrink-0 flex-col justify-center border-b py-2 pl-4 pr-12 text-left text-base">
                <Span className="line-clamp-2 leading-tight [overflow-wrap:anywhere]">
                  {name}
                </Span>
                <Span className="text-xs font-normal text-muted-foreground">
                  {panelTitle}
                </Span>
              </SheetTitle>
              <Div className="min-h-0 flex-1">{panelContent}</Div>
            </SheetContent>
          </Sheet>
        )}
      </Div>
    </Div>
  );
}

function MissingFile({
  message,
  onRetry,
  similar,
  locale,
  onOpenFile,
  onOpenFolder,
  onOpenPlace,
}: {
  /** What went wrong, null when there is no such file. */
  message: string | null;
  /** Asks for it again. */
  onRetry: (() => void) | undefined;
  similar: readonly string[];
  locale: CountryLanguage;
  onOpenFile: (path: string) => void;
  onOpenFolder: () => void;
  onOpenPlace: (place: Place) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="flex flex-col items-center gap-2">
      <EmptyBlock
        title={t(message === null ? "file.missing" : "file.failed")}
        message={message ?? t("file.missingText")}
        action={
          message !== null && onRetry
            ? { label: t("folder.retry"), onClick: onRetry }
            : { label: t("file.toFolder"), onClick: onOpenFolder }
        }
        className="pb-4"
      />
      {message === null ? (
        <Div className="flex flex-wrap justify-center gap-2 pb-4">
          {(["trash", "changes"] as const).map((view) => (
            <Button
              key={view}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenPlace({ view })}
            >
              {t(view === "trash" ? "nav.trash" : "nav.changes")}
            </Button>
          ))}
        </Div>
      ) : null}
      {message === null && similar.length > 0 ? (
        <>
          <Span className="text-sm text-muted-foreground">
            {t("file.similar")}
          </Span>
          {similar.map((path) => (
            <Button
              key={path}
              type="button"
              variant="link"
              size="unset"
              title={path}
              className="min-h-9"
              onClick={() => onOpenFile(path)}
            >
              {readableFileName(path, locale)}
            </Button>
          ))}
        </>
      ) : null}
    </Div>
  );
}

function PanelButton({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}): JSX.Element {
  return (
    <Button
      type="button"
      variant={pressed ? "secondary" : "ghost"}
      size="unset"
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      onClick={onClick}
      className={cn("h-9 w-9", !pressed && "text-muted-foreground")}
    >
      {children}
    </Button>
  );
}

function Notice({
  tone = "hint",
  children,
}: {
  tone?: "hint" | "problem";
  children: ReactNode;
}): JSX.Element {
  return (
    <Div
      role={tone === "problem" ? "alert" : undefined}
      className={cn(
        "flex shrink-0 flex-wrap items-center gap-2 border-b px-4 py-2 text-sm sm:px-6",
        tone === "problem"
          ? "bg-destructive/5 text-foreground"
          : "bg-muted/40 text-muted-foreground",
      )}
    >
      {children}
    </Div>
  );
}
