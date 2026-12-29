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
import { Video } from "next-vibe/ui/components/video";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { ComponentProps, JSX } from "react";

import { DeletedMediaPlaceholder } from "./deleted-media-placeholder";
import { useSignedChatFileUrl } from "./use-signed-file-url";

export function StoredVideo({
  src,
  ...props
}: Omit<ComponentProps<typeof Video>, "src"> & {
  src: string | undefined;
}): JSX.Element {
  const locale = useWidgetLocale();
  const link = useSignedChatFileUrl(src);
  return link === null ? (
    <DeletedMediaPlaceholder locale={locale} unavailable />
  ) : (
    <Video src={link} {...props} />
  );
}

export function StoredAudio({
  src,
  ...props
}: Omit<ComponentProps<typeof Audio>, "src"> & {
  src: string | undefined;
}): JSX.Element {
  const locale = useWidgetLocale();
  const link = useSignedChatFileUrl(src);
  return link === null ? (
    <DeletedMediaPlaceholder locale={locale} unavailable />
  ) : (
    <Audio src={link} {...props} />
  );
}

export function StoredFileLink({
  href,
  ...props
}: ComponentProps<typeof ExternalLink>): JSX.Element {
  // A refused file keeps its plain address: opening it says what is wrong.
  return <ExternalLink href={useSignedChatFileUrl(href) ?? href} {...props} />;
}
