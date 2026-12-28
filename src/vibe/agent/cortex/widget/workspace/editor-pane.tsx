"use client";

import { cortexDownloadUrl } from "next-vibe/agent/cortex/_shared/document-download";
import { formatBytes } from "next-vibe/agent/cortex/_shared/format-bytes";
import { CortexMediaPreview } from "next-vibe/agent/cortex/_shared/media-preview";
import { CortexPinControl } from "next-vibe/agent/cortex/_shared/pin-control";
import { CortexProtectionControl } from "next-vibe/agent/cortex/_shared/protection-toggle";
import readDefinitions from "next-vibe/agent/cortex/read/definition";
import { scopedTranslation as readTranslation } from "next-vibe/agent/cortex/read/i18n";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Download } from "next-vibe/ui/components/icons/Download";
import { History } from "next-vibe/ui/components/icons/History";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Lock } from "next-vibe/ui/components/icons/Lock";
import { Save } from "next-vibe/ui/components/icons/Save";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { ExternalLink } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { Textarea } from "next-vibe/ui/components/textarea";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, useMemo } from "react";

import { FileLinks } from "./file-links";

/** The editor grows with the file; the pane scrolls. */
const EDITOR_MIN_ROWS = 24;
const EDITOR_MAX_ROWS = 100_000;

interface EditorPaneProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  path: string;
  draft: string | undefined;
  saving: boolean;
  saveError: string | null;
  historyOpen: boolean;
  /** undefined = back to the saved content (tab is clean again). */
  onDraftChange: (path: string, draft: string | undefined) => void;
  onSave: (path: string) => void;
  onDelete: (usedIn: readonly string[]) => void;
  onOpenFile: (path: string) => void;
  onToggleHistory: () => void;
}

/**
 * One open file: cortex-read loads it (one cache entry per path), the text
 * area edits a local draft, Save writes it through cortex-write.
 */
export function EditorPane({
  locale,
  user,
  logger,
  path,
  draft,
  saving,
  saveError,
  historyOpen,
  onDraftChange,
  onSave,
  onDelete,
  onOpenFile,
  onToggleHistory,
}: EditorPaneProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: readT } = readTranslation.scopedT(locale);
  const file = useEndpoint(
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
  );
  const data = file.read?.data;
  const response = file.read?.response;
  const media = data?.mediaPreview;
  const isMediaFile = media !== undefined && !/\.md$/i.test(path);
  const isDirty = draft !== undefined;
  const editable =
    data !== undefined && !data.readonly && !data.truncated && !isMediaFile;
  const content = draft ?? data?.content ?? "";
  const lineCount = content.length === 0 ? 0 : content.split("\n").length;

  return (
    <Div className="flex h-full min-h-0 flex-col">
      {/* File toolbar */}
      <Div className="flex min-h-10 shrink-0 flex-wrap items-center gap-2 border-b px-3 py-1">
        <Span
          className="min-w-40 flex-1 truncate font-mono text-xs text-muted-foreground"
          title={path}
        >
          {path}
        </Span>
        {data?.readonly ? (
          <Badge variant="outline" className="gap-1 text-xs">
            <Lock className="h-3 w-3" />
            {t("workspace.readOnly")}
          </Badge>
        ) : data &&
          (data.responsePath.startsWith("/memories/") ||
            data.responsePath.startsWith("/documents/")) ? (
          <CortexProtectionControl
            path={data.responsePath}
            initialMode={data.protectionMode}
            locale={locale}
            user={user}
            logger={logger}
          />
        ) : null}
        {data?.pinned !== undefined && !data.readonly ? (
          <CortexPinControl
            path={data.responsePath}
            pinned={data.pinned}
            fits={data.pinFits !== false}
            // Unsaved text may still hold the old header line.
            disabled={isDirty}
            locale={locale}
            user={user}
            logger={logger}
          />
        ) : null}
        {isDirty ? (
          <Span className="text-xs text-amber-700 dark:text-amber-400">
            {t("workspace.unsaved")}
          </Span>
        ) : null}
        <Button
          type="button"
          variant={historyOpen ? "secondary" : "ghost"}
          size="xs"
          aria-pressed={historyOpen}
          onClick={onToggleHistory}
          className="gap-1.5"
        >
          <History className="h-3.5 w-3.5" />
          {t("workspace.history")}
        </Button>
        {data?.nodeType === "file" && data.downloadUrl ? (
          <Button asChild variant="outline" size="xs">
            <ExternalLink
              href={cortexDownloadUrl("", locale, data.responsePath)}
              className="gap-1.5"
              download
            >
              <Download className="h-3.5 w-3.5" />
              {readT("get.download.label")}
            </ExternalLink>
          </Button>
        ) : null}
        {data && !data.readonly ? (
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => onDelete(data.usedIn ?? [])}
            className="gap-1.5"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t("workspace.delete")}
          </Button>
        ) : null}
        {editable ? (
          <Button
            type="button"
            variant={isDirty ? "default" : "outline"}
            size="xs"
            disabled={!isDirty || saving}
            onClick={() => onSave(path)}
            className="gap-1.5"
            title="Ctrl+S"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {saving ? t("workspace.saving") : t("workspace.save")}
          </Button>
        ) : null}
      </Div>

      {saveError ? (
        <Div className="shrink-0 border-b border-destructive/30 bg-destructive/5 px-3 py-1.5 text-xs text-destructive">
          {t("workspace.saveFailed", { message: saveError })}
        </Div>
      ) : null}
      {data?.readonly ? (
        <Div className="shrink-0 border-b bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground">
          {t("workspace.readOnlyHint")}
        </Div>
      ) : null}
      {data?.note ? (
        <Div className="shrink-0 border-b bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground">
          {data.note}
        </Div>
      ) : null}

      <FileLinks
        locale={locale}
        links={data?.links}
        usedIn={data?.usedIn}
        onOpenFile={onOpenFile}
      />

      {/* Body */}
      <Div className="min-h-0 flex-1 overflow-auto">
        {media && (
          <Div className="bg-muted/30 p-3 sm:p-5">
            <CortexMediaPreview key={media.url} media={media} path={path} />
          </Div>
        )}
        {!data ? (
          response?.success === false ? (
            <Div className="flex flex-col gap-1 p-4 text-sm">
              <Span className="font-medium text-destructive">
                {t("workspace.fileFailed")}
              </Span>
              <Span className="text-xs text-muted-foreground">
                {response.message}
              </Span>
            </Div>
          ) : (
            <Div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("workspace.loading")}
            </Div>
          )
        ) : !isMediaFile ? (
          <Textarea
            value={content}
            readOnly={!editable}
            minRows={EDITOR_MIN_ROWS}
            maxRows={EDITOR_MAX_ROWS}
            aria-describedby="cortex-editor-status"
            onChangeText={(text) =>
              onDraftChange(path, text === data.content ? undefined : text)
            }
            className={cn(
              "min-h-full rounded-none border-0 bg-transparent px-4 py-3 font-mono text-sm leading-6 shadow-none focus-visible:ring-0",
              !editable && "text-foreground/80",
            )}
          />
        ) : null}
      </Div>

      {/* Status bar */}
      <Div
        id="cortex-editor-status"
        className="flex h-7 shrink-0 items-center gap-3 border-t bg-muted/30 px-3 text-xs text-muted-foreground"
      >
        {isMediaFile && media ? (
          <Span>{formatBytes(media.size)}</Span>
        ) : data ? (
          <Span>
            {t("workspace.stats", {
              lines: lineCount,
              size: formatBytes(new TextEncoder().encode(content).length),
            })}
          </Span>
        ) : null}
        {data?.updatedAt ? (
          <Span className="ml-auto">
            {new Date(data.updatedAt).toLocaleString(stableIntlLocale(locale))}
          </Span>
        ) : null}
      </Div>
    </Div>
  );
}
