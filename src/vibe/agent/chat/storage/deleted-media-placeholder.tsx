"use client";

import { scopedTranslation } from "next-vibe/agent/media/media-studio/history/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { recordUnavailableMediaFallback } from "next-vibe/logger/client-context";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { getElementById } from "next-vibe/ui/lib/dom";
import type { JSX } from "react";
import { useCallback, useEffect, useId, useRef } from "react";

export function DeletedMediaPlaceholder({
  locale,
  unavailable,
  id,
}: {
  locale: CountryLanguage;
  unavailable?: boolean;
  /** Set by useUnavailableMediaFallback so the failed media can find it. */
  id?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div
      id={id}
      className="rounded-lg border border-border/50 bg-muted px-3 py-2 text-sm text-muted-foreground"
    >
      <Span>{t(unavailable ? "delete.unavailable" : "delete.deleted")}</Span>
    </Div>
  );
}

/**
 * Tells the resource-error listener that a failed image of ours is answered
 * by the placeholder above (prod oal6Kub_D8BflfOX 12-18: an image-generation
 * result whose thread was deleted answered 404, the widget showed the
 * placeholder, and the listener still logged a broken-image warning). Pass
 * `onErrorEvent` to the element and `fallbackId` to the placeholder. An image
 * needs its 404, a stored player the signer's refusal; without the visible
 * placeholder every failure stays a warning.
 */
export function useUnavailableMediaFallback(
  src: string | undefined,
  unavailable: boolean,
): { fallbackId: string; onErrorEvent: (failure: Event) => void } {
  const fallbackId = useId();
  const pending = useRef<{ src: string; failures: Event[] } | null>(null);

  useEffect(() => {
    if (!unavailable || !src || pending.current?.src !== src) {
      return;
    }
    const placeholder = getElementById(fallbackId);
    if (!placeholder) {
      return;
    }
    for (const failure of pending.current.failures) {
      recordUnavailableMediaFallback(failure, placeholder);
    }
    pending.current = null;
  }, [fallbackId, src, unavailable]);

  const onErrorEvent = useCallback(
    (failure: Event): void => {
      if (!src) {
        return;
      }
      if (pending.current?.src !== src) {
        pending.current = { src, failures: [] };
      }
      pending.current.failures.push(failure);
    },
    [src],
  );
  return { fallbackId, onErrorEvent };
}
