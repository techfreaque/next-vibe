"use client";

import { resolveMediaSrc } from "next-vibe/agent/chat/storage/media-src";
import { signableChatFilePath } from "next-vibe/agent/chat/storage/signed-file-url-params";
import {
  isDamagedStorageUrl,
  isStorageUrl,
} from "next-vibe/agent/chat/storage/storage-url";
import { useSignedChatFileUrl } from "next-vibe/agent/chat/storage/use-signed-file-url";
import { scopedTranslation as imageTranslation } from "next-vibe/agent/media/image-generation/i18n";
import {
  IMAGE_MODE_PARAM,
  IMAGE_MODES,
  type ImageMode,
} from "next-vibe/agent/media/media-studio/create-kinds";
import { scopedTranslation } from "next-vibe/agent/media/media-studio/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { base64MediaHeader } from "next-vibe/core/utils/base64-media-header";
import { parseUrl } from "next-vibe/core/utils/parse-url";
import { recordExternalImageFallback } from "next-vibe/logger/client-context";
import { Div } from "next-vibe/ui/components/div";
import { Image as ImageIcon } from "next-vibe/ui/components/icons/Image";
import { Maximize } from "next-vibe/ui/components/icons/Maximize";
import { Pencil } from "next-vibe/ui/components/icons/Pencil";
import { Image } from "next-vibe/ui/components/image";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { Link } from "next-vibe/ui/components/link";
import { Nav } from "next-vibe/ui/components/nav";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { getElementById } from "next-vibe/ui/lib/dom";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetIsSubmitting,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useEffect, useId, useRef, useState } from "react";

const MODE_ICONS = {
  generate: ImageIcon,
  edit: Pencil,
  upscale: Maximize,
};

/** Create / Edit / Upscale switch at the top of the image page. */
export function ImageModeSwitch({ mode }: { mode: ImageMode }): JSX.Element {
  return <ImageModeLinks mode={mode} locale={useWidgetLocale()} />;
}

export function ImageModeLinks({
  mode,
  locale,
}: {
  mode: ImageMode;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Nav
      aria-label={t("imageModes.label")}
      className="grid grid-cols-3 gap-1 rounded-xl border bg-muted/40 p-1"
    >
      {IMAGE_MODES.map((item) => {
        const Icon = MODE_ICONS[item];
        const active = item === mode;
        return (
          <Link
            key={item}
            href={
              item === "generate"
                ? `/${locale}/media-studio/image`
                : `/${locale}/media-studio/image?${IMAGE_MODE_PARAM}=${item}`
            }
            aria-current={active ? "page" : undefined}
            className={`flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-medium ${active ? "bg-background font-semibold text-foreground shadow-sm" : "text-muted-foreground hover:bg-background hover:text-foreground"}`}
          >
            <Icon className="size-4 shrink-0" />
            <Span className="truncate">{t(`imageModes.${item}`)}</Span>
          </Link>
        );
      })}
    </Nav>
  );
}

const THREAD_FILES_PATH_MARKER = "/vibe/agent/chat/threads/files/";
const REFERENCE_FILE_NAME = {
  image: /^[^.].*\.(?:png|jpe?g|webp|gif|avif|svg|bmp|ico|tiff?)$/i,
  audio: /^[^.].*\.(?:mp3|wav|ogg|oga|opus|m4a|aac|flac|weba)$/i,
};
type ReferenceKind = keyof typeof REFERENCE_FILE_NAME;
export const SOURCE_IMAGE_PREVIEW_DEBOUNCE_MS = 400;

function hasCompleteThreadFilePath(
  pathname: string,
  kind: ReferenceKind,
): boolean {
  if (!pathname.includes(THREAD_FILES_PATH_MARKER)) {
    return true;
  }
  const [cleanPath = ""] = pathname.split(/[?#]/, 1);
  return (
    isStorageUrl(cleanPath) &&
    !isDamagedStorageUrl(cleanPath) &&
    REFERENCE_FILE_NAME[kind].test(cleanPath.split("/").at(-1) ?? "")
  );
}

/** Return a loadable media URL, skipping partial typing and non-web schemes. */
export function resolveReferenceSrc(
  value: string | undefined,
  kind: ReferenceKind = "image",
): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) {
    return undefined;
  }
  const resolved = resolveMediaSrc(trimmed);
  if (resolved.startsWith("/") && !resolved.startsWith("//")) {
    return hasCompleteThreadFilePath(resolved, kind) ? resolved : undefined;
  }
  const parsed = parseUrl(resolved);
  if (
    !parsed ||
    (parsed.protocol !== "http:" && parsed.protocol !== "https:")
  ) {
    return undefined;
  }
  const host = parsed.hostname.toLowerCase();
  const validHost =
    host === "localhost" ||
    (host.startsWith("[") && host.endsWith("]")) ||
    (host.includes(".") &&
      !host.startsWith(".") &&
      !host.endsWith(".") &&
      !host.includes(".."));
  if (!validHost || !hasCompleteThreadFilePath(parsed.pathname, kind)) {
    return undefined;
  }
  return resolved;
}

/**
 * True when a Studio reference/source URL matches what `resolveMediaReference`
 * accepts (complete `http(s)://` URL with a valid host, a complete own storage
 * file path, or a base64 `data:` URI). Blocks bare filenames, partial typing,
 * local paths, or `blob:` URLs before they 404 server-side (prod 2026-12-14
 * `CsKjh5AD2MItyu03`).
 */
export function isValidStudioMediaReference(
  value: string | undefined,
  kind: ReferenceKind = "image",
): boolean {
  const trimmed = value?.trim();
  if (!trimmed) {
    return false;
  }
  if (base64MediaHeader(trimmed)) {
    return true;
  }
  if (isStorageUrl(trimmed)) {
    return resolveReferenceSrc(trimmed, kind) !== undefined;
  }
  if (trimmed.startsWith("/")) {
    return false;
  }
  return resolveReferenceSrc(trimmed, kind) !== undefined;
}

export function useStudioSourceImage(value: string | undefined): {
  ready: boolean;
  unavailable: boolean;
  previewSrc: string | undefined;
} {
  const candidateSrc = resolveReferenceSrc(value);
  const [debouncedSrc, setDebouncedSrc] = useState<string | undefined>(
    () => candidateSrc,
  );

  useEffect(() => {
    if (candidateSrc === debouncedSrc) {
      return undefined;
    }
    const timer = setTimeout(
      () => {
        setDebouncedSrc(candidateSrc);
      },
      candidateSrc ? SOURCE_IMAGE_PREVIEW_DEBOUNCE_MS : 0,
    );
    return (): void => {
      clearTimeout(timer);
    };
  }, [candidateSrc, debouncedSrc]);

  // Studio submits the stored file reference under the current viewer's
  // permissions. Check the same path even when a pasted link was signed.
  const storagePath = signableChatFilePath(candidateSrc?.split(/[?#]/, 1)[0]);
  const currentSrc = candidateSrc === debouncedSrc ? candidateSrc : undefined;
  const signedSrc = useSignedChatFileUrl(
    currentSrc === undefined ? undefined : (storagePath ?? undefined),
  );
  return {
    ready:
      isValidStudioMediaReference(value) &&
      (storagePath === null || typeof signedSrc === "string"),
    unavailable: storagePath !== null && signedSrc === null,
    previewSrc: storagePath === null ? currentSrc : (signedSrc ?? undefined),
  };
}

/** Link field for the picture to edit or upscale, with a preview once set. */
export function SourceImageInput({
  label,
  value,
  source,
  onChange,
}: {
  label: string;
  value: string | undefined;
  source: ReturnType<typeof useStudioSourceImage>;
  onChange: (url: string | undefined) => void;
}): JSX.Element {
  const locale = useWidgetLocale();
  const submitting = useWidgetIsSubmitting();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: imageT } = imageTranslation.scopedT(locale);
  const id = useId();
  const hintId = useId();
  const fallbackId = useId();
  const [failed, setFailed] = useState<string | null>(null);
  const pendingFallback = useRef<{ src: string; failures: Event[] } | null>(
    null,
  );
  const src = source.previewSrc;
  const invalidReference =
    source.unavailable ||
    (Boolean(value?.trim()) && !isValidStudioMediaReference(value));

  useEffect(() => {
    if (!src || failed !== src || pendingFallback.current?.src !== src) {
      return;
    }
    const fallbackElement = getElementById(fallbackId);
    if (!fallbackElement) {
      return;
    }
    for (const failure of pendingFallback.current.failures) {
      recordExternalImageFallback(failure, fallbackElement);
    }
    pendingFallback.current = null;
  }, [failed, fallbackId, src]);

  return (
    <Div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="url"
        placeholder="https://"
        value={value ?? ""}
        onChangeText={(text) => onChange(text.trim() || undefined)}
        required
        disabled={!!submitting}
        aria-invalid={invalidReference || undefined}
        aria-describedby={
          source.unavailable ? `${hintId} ${fallbackId}` : hintId
        }
        className="min-h-11"
      />
      <P
        id={hintId}
        className={cn(
          "m-0 text-xs leading-relaxed",
          invalidReference ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {t("sourceHint")}
      </P>
      {src && failed !== src && (
        <Div className="overflow-hidden rounded-lg border bg-muted/40">
          <Image
            src={src}
            alt={label}
            width={512}
            height={512}
            unoptimized
            onError={() => setFailed(src)}
            onErrorEvent={(nativeEvent) => {
              if (pendingFallback.current?.src !== src) {
                pendingFallback.current = { src, failures: [] };
              }
              pendingFallback.current.failures.push(nativeEvent);
            }}
            className="max-h-56 w-full object-contain"
          />
        </Div>
      )}
      {(source.unavailable || (src && failed === src)) && (
        <Div
          id={fallbackId}
          role="alert"
          className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-800 dark:text-amber-300"
        >
          {source.unavailable
            ? imageT("post.errors.referenceUnavailable")
            : t("sourcePreviewFailed")}
        </Div>
      )}
    </Div>
  );
}
