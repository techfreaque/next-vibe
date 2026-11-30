"use client";

import type { JSX } from "react";
import { useState } from "react";

import { cn } from "../../../../unified-ui/_shared/cn";

/**
 * Provider logo image with a letter badge when the image cannot load.
 * Network content filters answer some provider logo URLs with their own
 * block page (prod 2026-11-29: /images/providers/uncensored.ai.png -> HTTP
 * 418 HTML from outside our edge); the model row keeps a clean mark instead
 * of a broken-image icon. The failed load itself is still reported by the
 * global resource error listener.
 */
export function ImageLogo({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}): JSX.Element {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (failedSrc === src) {
    return (
      <span
        role="img"
        aria-label={alt}
        className={cn(
          "inline-flex items-center justify-center rounded-sm bg-muted text-[0.6rem] font-semibold leading-none text-muted-foreground",
          className,
        )}
      >
        {alt.slice(0, 1)}
      </span>
    );
  }
  return (
    // oxlint-disable-next-line nextjs/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}
