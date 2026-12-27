"use client";

/**
 * File Attachments Display Component
 * Per-type rendering: images (preview), video (player), audio (player), generic (icon row).
 * Handles server-stored files (URL) and incognito files (base64 → blob URL).
 */
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Audio } from "next-vibe/ui/components/audio";
import { Div } from "next-vibe/ui/components/div";
import { Download } from "next-vibe/ui/components/icons/Download";
import { FileText } from "next-vibe/ui/components/icons/FileText";
import { Film } from "next-vibe/ui/components/icons/Film";
import { Image as ImageIcon } from "next-vibe/ui/components/icons/Image";
import { Music } from "next-vibe/ui/components/icons/Music";
import { Image } from "next-vibe/ui/components/image";
import { ExternalLink } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { Video } from "next-vibe/ui/components/video";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLocale,
  useWidgetLogger,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import {
  inlineAttachmentMimeType,
  safeAttachmentUrl,
} from "../../../../attachment-safety";
import { DeletedMediaPlaceholder } from "../../../../storage/deleted-media-placeholder";
import { withAttachmentLinkVia } from "../../../../storage/signed-file-url-params";
import { useSignedChatFileUrl } from "../../../../storage/use-signed-file-url";
import { scopedTranslation } from "../i18n";
import { isTrimmedIncognitoAttachment } from "./file-attachment-state";
import { useInlineBlobUrl } from "./inline-blob-url";
import { useImageLoadRetry } from "./use-image-load-retry";

interface FileAttachment {
  id: string;
  url: string;
  filename: string;
  mimeType: string;
  size: number;
  data?: string; // base64 for incognito mode
  unavailable?: boolean;
}

interface FileAttachmentsProps {
  attachments: FileAttachment[];
  className?: string;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) {
    return "0 B";
  }
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${Math.round((bytes / Math.pow(k, i)) * 100) / 100} ${sizes[i]}`;
}

function isImage(mimeType: string): boolean {
  return mimeType.startsWith("image/");
}

function isVideo(mimeType: string): boolean {
  return mimeType.startsWith("video/");
}

function isAudio(mimeType: string): boolean {
  return mimeType.startsWith("audio/");
}

function FileTypeIcon({
  mimeType,
  className,
}: {
  mimeType: string;
  className?: string;
}): JSX.Element {
  if (isImage(mimeType)) {
    return <ImageIcon className={cn("h-4 w-4", className)} />;
  }
  if (isVideo(mimeType)) {
    return <Film className={cn("h-4 w-4", className)} />;
  }
  if (isAudio(mimeType)) {
    return <Music className={cn("h-4 w-4", className)} />;
  }
  return <FileText className={cn("h-4 w-4", className)} />;
}

export function FileAttachments({
  attachments,
  className,
}: FileAttachmentsProps): JSX.Element | null {
  if (!attachments || attachments.length === 0) {
    return null;
  }

  return (
    <Div className={cn("flex flex-col gap-2 mt-2", className)}>
      {attachments.map((attachment) => (
        <FileAttachmentItem key={attachment.id} attachment={attachment} />
      ))}
    </Div>
  );
}

/**
 * Decode base64 data into a blob URL. Returns null when decoding fails.
 */
function createBlobUrlFromBase64(
  data: string,
  mimeType: string,
  logger: EndpointLogger,
  attachmentId: string,
): string | null {
  try {
    const byteString = atob(data);
    const ab = new ArrayBuffer(byteString.length);
    const ua = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ua[i] = byteString.charCodeAt(i);
    }
    const blob = new Blob([ab], { type: mimeType });
    return URL.createObjectURL(blob);
  } catch (error) {
    // Failed to generate blob URL - attachment falls back to generic card
    logger.error(
      "Chat: Failed to decode inline attachment to blob URL",
      parseError(error),
      {
        component: "FileAttachmentItem",
        operation: "createBlobUrlFromBase64",
        attachmentId,
        mimeType,
        base64Length: data.length,
      },
    );
    return null;
  }
}

/**
 * Single file attachment - picks the right renderer per media type.
 */
function FileAttachmentItem({
  attachment,
}: {
  attachment: FileAttachment;
}): JSX.Element {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const safeUrl = safeAttachmentUrl(attachment.url, { allowBlob: true });
  // Inline bytes become a blob: URL on our own origin. Their declared type is
  // message metadata anyone posting in a shared thread can write, so it only
  // survives when the browser renders it without running script.
  const mimeType =
    attachment.data && !safeUrl
      ? inlineAttachmentMimeType(attachment.mimeType)
      : attachment.mimeType;

  // Inline bytes (incognito) become a blob: URL; see useInlineBlobUrl.
  const blobDisplayUrl = useInlineBlobUrl({
    data: attachment.data && !safeUrl ? attachment.data : null,
    mimeType,
    decode: (data, type) =>
      createBlobUrlFromBase64(data, type, logger, attachment.id),
  });
  const displayUrl = safeUrl ?? blobDisplayUrl;

  if (attachment.unavailable) {
    return (
      <Div className="rounded-xl overflow-hidden bg-muted/20 border border-border/50">
        <DeletedMediaPlaceholder locale={locale} unavailable />
        <FileFooter attachment={attachment} displayUrl={null} />
      </Div>
    );
  }
  if (isTrimmedIncognitoAttachment(attachment)) {
    return <TrimmedAttachment attachment={attachment} />;
  }
  if (!displayUrl) {
    return <GenericAttachment attachment={attachment} displayUrl={null} />;
  }
  if (isImage(mimeType)) {
    return <ImageAttachment attachment={attachment} displayUrl={displayUrl} />;
  }
  if (isVideo(mimeType)) {
    return <VideoAttachment attachment={attachment} displayUrl={displayUrl} />;
  }
  if (isAudio(mimeType)) {
    return <AudioAttachment attachment={attachment} displayUrl={displayUrl} />;
  }
  return <GenericAttachment attachment={attachment} displayUrl={displayUrl} />;
}

function UnavailableAttachment(): JSX.Element {
  const locale = useWidgetLocale();
  return <DeletedMediaPlaceholder locale={locale} unavailable />;
}

function ImageAttachment({
  attachment,
  displayUrl,
}: {
  attachment: FileAttachment;
  displayUrl: string | null;
}): JSX.Element {
  const retry = useImageLoadRetry(displayUrl);
  // Opening or saving the full image may leave the page's session (iOS
  // download, Quick Look): use the signed link once it is there.
  const openUrl = useSignedChatFileUrl(displayUrl);

  if (retry.failed || (displayUrl !== null && openUrl === null)) {
    return (
      <Div className="rounded-xl overflow-hidden bg-muted/20 border border-border/50">
        <UnavailableAttachment />
        <FileFooter attachment={attachment} displayUrl={displayUrl} />
      </Div>
    );
  }

  return (
    <Div className="rounded-xl overflow-hidden bg-muted/20 border border-border/50">
      <ExternalLink
        href={openUrl ?? withAttachmentLinkVia(displayUrl ?? "", "fallback")}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
      >
        <Image
          key={retry.key}
          src={displayUrl ?? ""}
          alt={attachment.filename}
          width={800}
          height={600}
          unoptimized={true}
          className="w-full max-h-72 object-contain"
          onLoad={retry.onLoad}
          onError={retry.onError}
        />
      </ExternalLink>
      <FileFooter attachment={attachment} displayUrl={displayUrl} />
    </Div>
  );
}

function VideoAttachment({
  attachment,
  displayUrl,
}: {
  attachment: FileAttachment;
  displayUrl: string | null;
}): JSX.Element {
  const playbackUrl = useSignedChatFileUrl(displayUrl);
  // A page that comes back from the background (frozen tab, back/forward
  // restore) makes the browser report MEDIA_ERR_SRC_NOT_SUPPORTED for a file
  // that is fine (prod j2htd8ty: Android Chrome, readyState 0, no request
  // ever made). Read it once more when visible and online, like images;
  // only the second failure means the codec is the problem (e.g.
  // QuickTime/HEVC in Chrome leaves a black, dead player): then show the file
  // row instead; the file itself is fine.
  const retry = useImageLoadRetry(playbackUrl ?? null);
  if (displayUrl !== null && playbackUrl === null) {
    return <UnavailableAttachment />;
  }
  if (displayUrl !== null && retry.failed) {
    return (
      <GenericAttachment attachment={attachment} displayUrl={displayUrl} />
    );
  }
  return (
    <Div className="rounded-xl overflow-hidden bg-black/80 border border-border/50">
      <Video
        key={retry.key}
        src={playbackUrl ?? undefined}
        controls
        preload="metadata"
        className="w-full max-h-72 object-contain"
        style={{ display: "block" }}
        data-format-fallback="true"
        onLoadedMetadata={retry.onLoad}
        onError={(event): void => {
          if (
            event.currentTarget.error?.code ===
            MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED
          ) {
            retry.onError();
          }
        }}
      />
      <FileFooter attachment={attachment} displayUrl={displayUrl} />
    </Div>
  );
}

function AudioAttachment({
  attachment,
  displayUrl,
}: {
  attachment: FileAttachment;
  displayUrl: string | null;
}): JSX.Element {
  const playbackUrl = useSignedChatFileUrl(displayUrl);
  return (
    <Div className="rounded-xl bg-muted/30 border border-border/50 px-3 py-2.5">
      <Div className="flex items-center gap-2 mb-2">
        <Music className="h-4 w-4 text-primary/70 shrink-0" />
        <Span className="text-xs font-medium truncate flex-1">
          {attachment.filename}
        </Span>
        <Span className="text-xs text-muted-foreground shrink-0">
          {formatFileSize(attachment.size)}
        </Span>
        {displayUrl && playbackUrl && (
          <ExternalLink
            href={playbackUrl}
            download={attachment.filename}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 p-1 hover:bg-muted rounded transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
          </ExternalLink>
        )}
      </Div>
      {displayUrl !== null && playbackUrl === null ? (
        <UnavailableAttachment />
      ) : (
        <Audio
          src={playbackUrl ?? undefined}
          controls
          preload="metadata"
          className="w-full h-9"
          style={{ display: "block" }}
        />
      )}
    </Div>
  );
}

function TrimmedAttachment({
  attachment,
}: {
  attachment: FileAttachment;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="rounded-xl bg-muted/30 border border-dashed border-border/60 flex items-center gap-2 px-3 py-2">
      <FileTypeIcon
        mimeType={attachment.mimeType}
        className="text-muted-foreground shrink-0"
      />
      <Div className="flex-1 min-w-0">
        <Div className="text-xs font-medium truncate">
          {attachment.filename}
        </Div>
        <Div className="text-[10px] text-muted-foreground">
          {t("attachmentNotStored")}
        </Div>
      </Div>
    </Div>
  );
}

function GenericAttachment({
  attachment,
  displayUrl,
}: {
  attachment: FileAttachment;
  displayUrl: string | null;
}): JSX.Element {
  return (
    <Div className="rounded-xl bg-muted/30 border border-border/50">
      <FileFooter attachment={attachment} displayUrl={displayUrl} showIcon />
    </Div>
  );
}

function FileFooter({
  attachment,
  displayUrl,
  showIcon = false,
}: {
  attachment: FileAttachment;
  displayUrl: string | null;
  showIcon?: boolean;
}): JSX.Element {
  const downloadUrl = useSignedChatFileUrl(displayUrl);
  return (
    <Div className="flex items-center gap-2 px-3 py-2">
      {showIcon && (
        <FileTypeIcon
          mimeType={attachment.mimeType}
          className="text-muted-foreground shrink-0"
        />
      )}
      <Div className="flex-1 min-w-0">
        <Div className="text-xs font-medium truncate">
          {attachment.filename}
        </Div>
        <Div className="text-[10px] text-muted-foreground">
          {formatFileSize(attachment.size)}
        </Div>
        {showIcon && displayUrl !== null && downloadUrl === null && (
          <UnavailableAttachment />
        )}
      </Div>
      {displayUrl && downloadUrl && (
        <ExternalLink
          href={downloadUrl}
          download={attachment.filename}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 p-1.5 hover:bg-muted rounded-md transition-colors"
          title="Download"
        >
          <Download className="h-3.5 w-3.5" />
        </ExternalLink>
      )}
    </Div>
  );
}
