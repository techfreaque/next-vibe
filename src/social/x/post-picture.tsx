"use client";

import { cortexDownloadUrl } from "next-vibe/agent/cortex/_shared/document-download";
import { Image } from "next-vibe/ui/components/image";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { scopedTranslation } from "./i18n";

/** The picture of a post: a file just chosen, an address or a Cortex path. */
export function PostPicture({ image }: { image: string }): JSX.Element {
  const locale = useWidgetLocale();
  return (
    <Image
      src={image.startsWith("/") ? cortexDownloadUrl("", locale, image) : image}
      alt={scopedTranslation.scopedT(locale).t("fields.imageAlt")}
      width={960}
      height={540}
      unoptimized
      className="h-auto max-h-64 w-auto max-w-full self-start rounded-md object-contain"
    />
  );
}
