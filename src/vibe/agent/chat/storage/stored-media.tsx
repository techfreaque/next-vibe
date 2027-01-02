"use client";

/**
 * Players and download links for stored chat files in tool results, the
 * studio and Cortex. A phone's media player and download manager fetch
 * outside the page's session and are refused without a signed link (prod
 * j0n461orP0hAqWSU, 8M0Ot9FqoVLfyKXl). Anything that is not a stored chat file
 * keeps its address.
 */

import { Audio } from "next-vibe/ui/components/audio";
import { ExternalLink } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { Video } from "next-vibe/ui/components/video";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { ComponentProps, JSX } from "react";

import {
  DeletedMediaPlaceholder,
  useUnavailableMediaFallback,
} from "./deleted-media-placeholder";
import {
  useRecheckChatFileLink,
  useSignedChatFileUrl,
} from "./use-signed-file-url";

/**
 * The link of a stored file's player. When the player fails, the signer says
 * whether the file is still there; if not, the placeholder replaces the dead
 * player and answers its error (prod _B6uzZKUMnx4-UiU 2026-12-30: a preview
 * whose chat had been deleted).
 */
function useStoredPlayer(src: string | undefined): {
  link: string | null | undefined;
  fallbackId: string;
  onPlayerError: (failure: Event) => void;
} {
  const link = useSignedChatFileUrl(src);
  const recheck = useRecheckChatFileLink(src);
  const { fallbackId, onErrorEvent } = useUnavailableMediaFallback(
    src,
    link === null,
  );
  return {
    link,
    fallbackId,
    onPlayerError: (failure): void => {
      onErrorEvent(failure);
      recheck();
    },
  };
}

export function StoredVideo({
  src,
  onError,
  ...props
}: Omit<ComponentProps<typeof Video>, "src"> & {
  src: string | undefined;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { link, fallbackId, onPlayerError } = useStoredPlayer(src);
  return link === null ? (
    <DeletedMediaPlaceholder locale={locale} unavailable id={fallbackId} />
  ) : (
    <Video
      src={link}
      {...props}
      data-stored-file="true"
      onError={(event) => {
        onPlayerError(event.nativeEvent);
        onError?.(event);
      }}
    />
  );
}

export function StoredAudio({
  src,
  onError,
  ...props
}: Omit<ComponentProps<typeof Audio>, "src"> & {
  src: string | undefined;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { link, fallbackId, onPlayerError } = useStoredPlayer(src);
  return link === null ? (
    <DeletedMediaPlaceholder locale={locale} unavailable id={fallbackId} />
  ) : (
    <Audio
      src={link}
      {...props}
      data-stored-file="true"
      onError={(event) => {
        onPlayerError(event.nativeEvent);
        onError?.(event);
      }}
    />
  );
}

/**
 * A download link of a stored file. It is no link while the signed one is being
 * made, also after an expiry: a browser's downloader asking for the cookie
 * address is refused once the cookies are gone (prod j0n461orP0hAqWSU).
 */
export function StoredFileLink({
  href,
  ...props
}: ComponentProps<typeof ExternalLink>): JSX.Element {
  const link = useSignedChatFileUrl(href);
  if (link === undefined) {
    return (
      <Span
        className={props.className}
        title={props.title}
        ariaLabel={props.ariaLabel}
      >
        {props.children}
      </Span>
    );
  }
  // A refused file keeps its plain address: opening it says what is wrong.
  return <ExternalLink href={link ?? href} {...props} />;
}
