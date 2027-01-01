"use client";

import { recordExternalImageFallback } from "next-vibe/logger/client-context";
import { Div } from "next-vibe/ui/components/div";
import { Image } from "next-vibe/ui/components/image";
import { getElementById } from "next-vibe/ui/lib/dom";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { type JSX, useEffect, useRef, useState } from "react";

/**
 * The picture a person gave a media tool to work on, or why it cannot be
 * shown. Without `src` only the reason shows.
 */
export function SourceImagePreview({
  src,
  alt,
  failedText,
  fallbackId,
  className,
}: {
  src: string | undefined;
  alt: string;
  failedText: string;
  fallbackId: string;
  className: string;
}): JSX.Element {
  const [failed, setFailed] = useState<string | null>(null);
  const pendingFailures = useRef<{ src: string; failures: Event[] } | null>(
    null,
  );

  useEffect(() => {
    if (failed !== src || pendingFailures.current?.src !== src) {
      return;
    }
    const fallback = getElementById(fallbackId);
    if (!fallback) {
      return;
    }
    for (const failure of pendingFailures.current.failures) {
      recordExternalImageFallback(failure, fallback);
    }
    pendingFailures.current = null;
  }, [failed, fallbackId, src]);

  const unavailable = src === undefined || failed === src;
  return (
    <>
      {unavailable && (
        <Div
          id={fallbackId}
          role="alert"
          className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-800 dark:text-amber-300"
        >
          {failedText}
        </Div>
      )}
      {/* Stays mounted: the page loads a picture the network lost once more.
          Removed, it stayed "unavailable" for good (prod NSEEtzPWyGyoZxsf). */}
      {src !== undefined && (
        <Div
          className={
            unavailable
              ? "hidden"
              : "overflow-hidden rounded-lg border bg-muted/40"
          }
        >
          <Image
            src={src}
            alt={alt}
            width={512}
            height={512}
            unoptimized
            loading={unavailable ? "eager" : undefined}
            onError={() => setFailed(src)}
            onErrorEvent={(nativeEvent) => {
              if (pendingFailures.current?.src !== src) {
                pendingFailures.current = { src, failures: [] };
              }
              pendingFailures.current.failures.push(nativeEvent);
            }}
            onLoad={() => setFailed(null)}
            className={cn("w-full object-contain", className)}
          />
        </Div>
      )}
    </>
  );
}
