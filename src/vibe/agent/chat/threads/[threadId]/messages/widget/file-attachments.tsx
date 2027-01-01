"use client";

/**
 * File Attachments Display Component
 * Per-type rendering: images (preview), video (player), audio (player), generic (icon row).
 * Handles server-stored files (URL) and incognito files (base64 → blob URL).
 */
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Alert, AlertDescription } from "next-vibe/ui/components/alert";
import { Audio } from "next-vibe/ui/components/audio";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Download } from "next-vibe/ui/components/icons/Download";
import { FileText } from "next-vibe/ui/components/icons/FileText";
import { Film } from "next-vibe/ui/components/icons/Film";
import { Image as ImageIcon } from "next-vibe/ui/components/icons/Image";
import { Mic } from "next-vibe/ui/components/icons/Mic";
import { Music } from "next-vibe/ui/components/icons/Music";
import { Image } from "next-vibe/ui/components/image";
import { ExternalLink } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { Video } from "next-vibe/ui/components/video";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import type { JSX } from "react";
import { useState } from "react";

import {
  isAcceptedVoiceSampleType,
  VOICE_NAME_MAX_LENGTH,
} from "../../../../../media/text-to-speech/voices/constants";
import voicesEndpoints from "../../../../../media/text-to-speech/voices/definition";
import { useMyVoices } from "../../../../../media/text-to-speech/voices/hooks";
import { scopedTranslation as voicesScopedTranslation } from "../../../../../media/text-to-speech/voices/i18n";
import { VoiceCloneConsentCard } from "../../../../../media/text-to-speech/voices/widget";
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
  /** The files came with an answer, not from the person. */
  fromAnswer?: boolean;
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
  fromAnswer = false,
}: FileAttachmentsProps): JSX.Element | null {
  if (!attachments || attachments.length === 0) {
    return null;
  }

  return (
    <Div className={cn("flex flex-col gap-2 mt-2", className)}>
      {attachments.map((attachment) => (
        <FileAttachmentItem
          key={attachment.id}
          attachment={attachment}
          fromAnswer={fromAnswer}
        />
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
  fromAnswer,
}: {
  attachment: FileAttachment;
  fromAnswer: boolean;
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
    return (
      <ImageAttachment
        attachment={attachment}
        displayUrl={displayUrl}
        imageSrc={
          safeUrl ? safeUrl : `data:${mimeType};base64,${attachment.data ?? ""}`
        }
      />
    );
  }
  if (isVideo(mimeType)) {
    return (
      <VideoAttachment
        attachment={attachment}
        displayUrl={displayUrl}
        fromAnswer={fromAnswer}
      />
    );
  }
  if (isAudio(mimeType)) {
    return (
      <AudioAttachment
        attachment={attachment}
        displayUrl={displayUrl}
        fromAnswer={fromAnswer}
      />
    );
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
  imageSrc,
}: {
  attachment: FileAttachment;
  displayUrl: string;
  /**
   * Inline bytes go into the picture itself: a browser whose blob storage is
   * broken reads every blob: URL as 0 bytes (prod NSEEtzPWyGyoZxsf). The link
   * keeps the blob: URL, browsers open no data: URL in a tab.
   */
  imageSrc: string;
}): JSX.Element {
  const retry = useImageLoadRetry(displayUrl);
  // Opening or saving the full image may leave the page's session (iOS
  // download, Quick Look): use the signed link once it is there.
  const openUrl = useSignedChatFileUrl(displayUrl);

  // The person's own file is there, this browser just cannot decode it (prod
  // W02o2NYy06N3aZDj): show the file row, as for a video.
  if (retry.failed && displayUrl.startsWith("blob:")) {
    return (
      <GenericAttachment attachment={attachment} displayUrl={displayUrl} />
    );
  }
  if (retry.failed || openUrl === null) {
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
        href={openUrl ?? withAttachmentLinkVia(displayUrl, "fallback")}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
      >
        <Image
          key={retry.key}
          src={imageSrc}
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
  fromAnswer,
}: {
  attachment: FileAttachment;
  displayUrl: string | null;
  fromAnswer: boolean;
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
        data-picked-file-size={fromAnswer ? undefined : attachment.size}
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
  fromAnswer,
}: {
  attachment: FileAttachment;
  displayUrl: string | null;
  fromAnswer: boolean;
}): JSX.Element {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t: voicesT } = voicesScopedTranslation.scopedT(locale);
  const playbackUrl = useSignedChatFileUrl(displayUrl);
  // As for a video: a browser without the codec leaves a dead player (prod
  // PysgZ5g4SEdKR7WL: an .m4a in Edge). Name, size and download stay.
  const retry = useImageLoadRetry(playbackUrl ?? null);
  const canClone =
    !user.isPublic &&
    Boolean(attachment.url) &&
    (attachment.url.startsWith("/") || attachment.url.startsWith("http")) &&
    isAcceptedVoiceSampleType(attachment.mimeType);
  const { consentAccepted } = useMyVoices(user, logger, { enabled: canClone });
  const uploadMutation = useApiMutation(
    voicesEndpoints.POST,
    logger,
    user,
    voicesEndpoints.POST.options?.mutationOptions,
  );
  const [showConsent, setShowConsent] = useState(false);
  const [cloning, setCloning] = useState(false);
  const [cloned, setCloned] = useState<{
    id: string;
    voiceName: string;
  } | null>(null);
  const [cloneError, setCloneError] = useState<string | null>(null);

  const defaultVoiceName =
    attachment.filename
      .replace(/\.[^.]+$/, "")
      .trim()
      .slice(0, VOICE_NAME_MAX_LENGTH) || "Cloned voice";

  const handleCloneClick = (): void => {
    if (cloning) {
      return;
    }
    setCloneError(null);
    if (consentAccepted !== true) {
      setShowConsent((open) => !open);
      return;
    }
    setCloning(true);
    void uploadMutation
      .mutateAsync({
        requestData: {
          name: defaultVoiceName,
          fileUrl: attachment.url,
        },
      })
      .then((result) => {
        setCloning(false);
        if (result.success) {
          const id = result.data.customVoiceId ?? result.data.id;
          if (id) {
            setCloned({
              id,
              voiceName: result.data.voiceName ?? defaultVoiceName,
            });
            return undefined;
          }
          if (result.data.consentRequired) {
            setShowConsent(true);
            return undefined;
          }
        }
        setCloneError(
          result.success ? voicesT("errors.server.title") : result.message,
        );
        return undefined;
      })
      .catch(() => {
        setCloning(false);
        setCloneError(voicesT("errors.server.title"));
      });
  };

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
        {canClone && !cloned && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 shrink-0 gap-1 px-2 text-xs"
            disabled={cloning}
            onClick={handleCloneClick}
            data-testid="attachment-clone-voice-button"
          >
            <Mic className="h-3 w-3" />
            {cloning
              ? voicesT("widget.saving")
              : voicesT("widget.cloneThisVoice")}
          </Button>
        )}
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
      ) : retry.failed ? null : (
        <Audio
          key={retry.key}
          src={playbackUrl ?? undefined}
          controls
          preload="metadata"
          className="w-full h-9"
          style={{ display: "block" }}
          data-format-fallback="true"
          data-picked-file-size={fromAnswer ? undefined : attachment.size}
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
      )}
      {cloneError && (
        <Div className="mt-2">
          <Alert variant="destructive">
            <AlertDescription>{cloneError}</AlertDescription>
          </Alert>
        </Div>
      )}
      {cloned && (
        <Div
          className="mt-2 flex items-center gap-2 rounded-lg border border-success/30 bg-success/5 px-2.5 py-2"
          data-testid="attachment-clone-voice-success"
          data-voice-id={cloned.id}
        >
          <Mic className="h-3.5 w-3.5 shrink-0 text-success" />
          <Div className="min-w-0 flex-1">
            <Span className="block truncate text-xs font-medium">
              {cloned.voiceName}
            </Span>
            <Span className="block truncate font-mono text-[11px] text-muted-foreground">
              {voicesT("widget.voiceId", { id: cloned.id })}
            </Span>
          </Div>
        </Div>
      )}
      {showConsent && !cloned && (
        <Div className="mt-2">
          <VoiceCloneConsentCard
            voiceName={defaultVoiceName}
            fileUrl={attachment.url}
            onCloned={(res) => {
              setCloned(res);
              setShowConsent(false);
            }}
          />
        </Div>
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
