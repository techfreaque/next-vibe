"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Image } from "next-vibe/ui/components/image";
import { ExternalLink } from "next-vibe/ui/components/link";
import { type JSX, useState } from "react";

import { DeletedMediaPlaceholder } from "./deleted-media-placeholder";

export function ImageResultPreview({
  src,
  alt,
  title,
  locale,
}: {
  src: string;
  alt: string;
  title: string;
  locale: CountryLanguage;
}): JSX.Element {
  const [unavailable, setUnavailable] = useState(false);
  return (
    <>
      {unavailable && <DeletedMediaPlaceholder locale={locale} unavailable />}
      {/* Keep the element mounted so the browser's image recovery can finish. */}
      <ExternalLink
        href={src}
        title={title}
        className={
          unavailable ? "hidden" : "block overflow-hidden rounded-lg bg-muted"
        }
      >
        <Image
          src={src}
          alt={alt}
          width={768}
          height={768}
          unoptimized
          loading={unavailable ? "eager" : undefined}
          className="max-h-[28rem] w-full object-contain"
          onError={() => setUnavailable(true)}
          onLoad={() => setUnavailable(false)}
        />
      </ExternalLink>
    </>
  );
}
