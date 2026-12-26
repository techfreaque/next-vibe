"use client";

/**
 * One load retry for chat images (attachments and generated media).
 *
 * Mobile browsers fail image loads of a page that just came back from the
 * background before the network works again (prod W02o2NYy06N3aZDj: iOS
 * Safari, a generated image failed 58 ms after the tab returned from 220 s in
 * the background, and the answer showed "media unavailable" for good). A
 * failed load is therefore read once more when the page is visible and online
 * (remount via `key`); only a second failure counts as unavailable. Local
 * blob:/data: URLs are not retried.
 */

import {
  addDocumentListener,
  addWindowListener,
  getVisibilityState,
} from "next-vibe/ui/lib/dom";
import { isOnline } from "next-vibe/ui/lib/media";
import { useEffect, useState } from "react";

import { canRetryAttachmentImageUrl } from "./file-attachment-state";

export const MAX_IMAGE_LOAD_RETRIES = 1;
const IMAGE_RETRY_DELAY_MS = 500;

interface RetryState {
  url: string | null;
  attempts: number;
  pending: boolean;
  failed: boolean;
}

export interface ImageLoadRetry {
  /** Remount key for the `<img>`: changes for each retry. */
  key: string;
  /** Every retry failed (or the URL cannot be retried): show the fallback. */
  failed: boolean;
  onLoad: () => void;
  onError: () => void;
}

export function useImageLoadRetry(url: string | null): ImageLoadRetry {
  const [state, setState] = useState<RetryState>({
    url,
    attempts: 0,
    pending: false,
    failed: false,
  });
  const current = state.url === url;
  const attempts = current ? state.attempts : 0;
  const pending = current && state.pending;
  const failed = current && state.failed;

  useEffect(() => {
    if (!pending || !url) {
      return undefined;
    }
    let timer: ReturnType<typeof setTimeout> | null = null;
    const retryWhenReady = (): void => {
      if (getVisibilityState() !== "visible" || !isOnline()) {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
        return;
      }
      if (timer !== null) {
        return;
      }
      timer = setTimeout(() => {
        timer = null;
        // A suspended page can run the timer before it delivers the queued
        // visibility or connectivity event. Keep the retry for when it can run.
        if (getVisibilityState() !== "visible" || !isOnline()) {
          return;
        }
        setState((prev) =>
          prev.url !== url || !prev.pending
            ? prev
            : {
                url,
                attempts: prev.attempts + 1,
                pending: false,
                failed: false,
              },
        );
      }, IMAGE_RETRY_DELAY_MS);
    };
    retryWhenReady();
    const removeVisibility = addDocumentListener(
      "visibilitychange",
      retryWhenReady,
    );
    const removeOnline = addWindowListener("online", retryWhenReady);
    const removeOffline = addWindowListener("offline", retryWhenReady);
    return (): void => {
      if (timer !== null) {
        clearTimeout(timer);
      }
      removeVisibility();
      removeOnline();
      removeOffline();
    };
  }, [pending, url]);

  return {
    key: `${url ?? ""}:${attempts}`,
    failed,
    onLoad: (): void => {
      if (pending || failed) {
        setState({ url, attempts, pending: false, failed: false });
      }
    },
    onError: (): void => {
      if (pending) {
        return;
      }
      if (
        !canRetryAttachmentImageUrl(url) ||
        attempts >= MAX_IMAGE_LOAD_RETRIES
      ) {
        setState({ url, attempts, pending: false, failed: true });
        return;
      }
      setState({ url, attempts, pending: true, failed: false });
    },
  };
}
