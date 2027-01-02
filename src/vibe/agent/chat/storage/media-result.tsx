"use client";

/**
 * A finished picture, sound or video with its buttons: in an answer a model
 * wrote itself and in the box of the tool that made it.
 */

import { getMediaModelName } from "next-vibe/agent/media/media-studio/model-name";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Audio } from "next-vibe/ui/components/audio";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { Download } from "next-vibe/ui/components/icons/Download";
import { X } from "next-vibe/ui/components/icons/X";
import { Image } from "next-vibe/ui/components/image";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { Video } from "next-vibe/ui/components/video";
import {
  copyImageToClipboard,
  copyToClipboard,
} from "next-vibe/ui/lib/clipboard";
import { downloadFromUrl } from "next-vibe/ui/lib/download";
import { useWidgetLogger } from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  type JSX,
  type ReactNode,
  useCallback,
  useEffect,
  useState,
} from "react";

import { scopedTranslation } from "../threads/[threadId]/messages/i18n";
import { useImageLoadRetry } from "../threads/[threadId]/messages/widget/use-image-load-retry";
import { DeletedMediaPlaceholder } from "./deleted-media-placeholder";
import { withAttachmentLinkVia } from "./signed-file-url-params";
import { useSignedChatFileUrl } from "./use-signed-file-url";

export type MediaResultType = "image" | "audio" | "video";

/** Only the ratio counts: the file is as wide as its place. */
export interface MediaShape {
  width: number;
  height: number;
}

/**
 * Copy/Download action buttons for generated media (image or audio).
 */
function MediaActions({
  url,
  type,
  locale,
  model,
  children,
}: {
  url: string;
  type: MediaResultType;
  locale: CountryLanguage;
  model?: string | null;
  /** Further buttons of the same row. */
  children?: ReactNode;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useWidgetLogger();
  const [copyResult, setCopyResult] = useState<"copied" | "failed" | null>(
    null,
  );
  // The download hands the file to the browser's downloader, which on
  // iOS/WebKit fetches it without our cookies: it needs the signed link.
  const downloadUrl = useSignedChatFileUrl(url);

  const handleCopy = useCallback((): void => {
    const source = {
      component: "MediaActions",
      operation: `copyGenerated-${type}`,
    };
    const copy =
      type === "image"
        ? copyImageToClipboard(url, logger, source)
        : // The link only works in this browser, and the marker identifies
          // copied links when a later fetch arrives without cookies.
          copyToClipboard(withAttachmentLinkVia(url, "copy"), logger, source);
    void copy.then((copiedOk) => {
      setCopyResult(copiedOk ? "copied" : "failed");
      setTimeout(() => setCopyResult(null), 2000);
      return undefined;
    });
  }, [url, type, logger]);

  const handleDownload = useCallback((): void => {
    if (!downloadUrl) {
      return;
    }
    const ext = type === "image" ? "jpg" : type === "audio" ? "mp3" : "mp4";
    const filename = `generated-${type}-${Date.now()}.${ext}`;
    downloadFromUrl(filename, downloadUrl);
  }, [downloadUrl, type]);

  if (downloadUrl === null) {
    return null;
  }

  const copyLabel =
    copyResult === "copied"
      ? t("widget.common.generatedMediaActions.copied")
      : copyResult === "failed"
        ? t("widget.common.copyButton.copyFailed")
        : t("widget.common.generatedMediaActions.copy");

  const modelName = getMediaModelName(model);

  return (
    <Div className="flex flex-wrap items-center gap-1 mt-1.5">
      <Button
        variant="ghost"
        size="unset"
        onClick={handleCopy}
        title={copyLabel}
        className="flex items-center gap-1 px-1.5 py-0.5 rounded text-xs text-muted-foreground hover:text-foreground"
      >
        {copyResult === "copied" ? (
          <Check className="h-3.5 w-3.5 text-success" />
        ) : copyResult === "failed" ? (
          <X className="h-3.5 w-3.5 text-destructive" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
        {copyLabel}
      </Button>
      <Button
        variant="ghost"
        size="unset"
        onClick={handleDownload}
        disabled={!downloadUrl}
        title={t("widget.common.generatedMediaActions.download")}
        className="flex items-center gap-1 px-1.5 py-0.5 rounded text-xs text-muted-foreground hover:text-foreground"
      >
        <Download className="h-3.5 w-3.5" />
        {t("widget.common.generatedMediaActions.download")}
      </Button>
      {modelName && (
        <Span className="py-0.5 text-xs text-muted-foreground">
          {modelName}
        </Span>
      )}
      {children}
    </Div>
  );
}

/**
 * Generated image with prompt toggle.
 * Shows the image by default; clicking "Show prompt" swaps it for the refined prompt text.
 */
function GeneratedImageWithPrompt({
  url,
  prompt,
  locale,
  model,
  shape = { width: 1024, height: 1024 },
  onError,
}: {
  url: string;
  prompt: string;
  shape?: MediaShape;
  locale: CountryLanguage;
  model?: string | null;
  onError: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [showPrompt, setShowPrompt] = useState(false);
  // A load that fails right after the tab resumed is read once more before
  // the answer shows "unavailable" (prod W02o2NYy06N3aZDj).
  const retry = useImageLoadRetry(url);
  useEffect(() => {
    if (retry.failed) {
      onError();
    }
  }, [retry.failed, onError]);

  return (
    <Div className="mt-2 max-w-lg">
      {showPrompt ? (
        <P className="text-sm text-muted-foreground italic px-1">{prompt}</P>
      ) : (
        <Image
          key={retry.key}
          src={url}
          alt={prompt || "Generated image"}
          unoptimized
          width={shape.width}
          height={shape.height}
          onLoad={retry.onLoad}
          onError={retry.onError}
          className="rounded-lg w-full h-auto"
        />
      )}
      <Div className="mt-1.5">
        <MediaActions url={url} type="image" locale={locale} model={model}>
          {prompt ? (
            <Button
              variant="ghost"
              size="unset"
              onClick={() => setShowPrompt((v) => !v)}
              className="flex items-center gap-1 px-1.5 py-0.5 rounded text-xs text-muted-foreground hover:text-foreground"
            >
              {showPrompt
                ? t("widget.common.generatedMediaActions.hidePrompt")
                : t("widget.common.generatedMediaActions.showPrompt")}
            </Button>
          ) : null}
        </MediaActions>
      </Div>
    </Div>
  );
}

/** One file a model made. A file that is gone shows as such. */
export function MediaResult({
  type,
  url,
  prompt,
  model,
  shape,
  locale,
}: {
  type: MediaResultType;
  url: string;
  prompt?: string | null;
  /** Left out where nobody knows it: the place then follows the file. */
  shape?: MediaShape;
  /** Left out where the model already stands above the file. */
  model?: string | null;
  locale: CountryLanguage;
}): JSX.Element {
  const [failedUrl, setFailedUrl] = useState<string>();
  const onError = useCallback((): void => setFailedUrl(url), [url]);
  const playbackUrl = useSignedChatFileUrl(type === "image" ? null : url);

  if (failedUrl === url || (type !== "image" && playbackUrl === null)) {
    return <DeletedMediaPlaceholder locale={locale} unavailable />;
  }
  if (type === "image") {
    return (
      <GeneratedImageWithPrompt
        url={url}
        prompt={prompt ?? ""}
        model={model}
        shape={shape}
        locale={locale}
        onError={onError}
      />
    );
  }
  return (
    <Div className={type === "audio" ? "mt-2 w-full" : "mt-2 max-w-lg"}>
      {type === "audio" ? (
        <Audio
          src={playbackUrl ?? undefined}
          controls
          className="w-full"
          onError={onError}
        />
      ) : (
        <Video
          src={playbackUrl ?? undefined}
          width={shape?.width}
          height={shape?.height}
          controls
          onError={onError}
          className="rounded-lg w-full h-auto"
        />
      )}
      <MediaActions url={url} model={model} type={type} locale={locale} />
    </Div>
  );
}
