"use client";

import { addDocumentListener, getVisibilityState } from "next-vibe/ui/lib/dom";
import { create } from "zustand";

import type { StatusGetResponseOutput } from "./status/definition";

export const OWN_NEWSLETTER_STATUS_QUERY_KEY = "newsletter-status-own";
export const NEWSLETTER_STATUS_QUERY_PREFIX = "newsletter-status";

export const useNewsletterEmail = create<{
  email: string;
  setEmail: (email: string) => void;
}>((set) => ({ email: "", setEmail: (email): void => set({ email }) }));

export type NewsletterPromoState = "loading" | "confirmed" | "pending" | "none";

/** Defer the first status read in a background tab until its page is visible. */
export function whenNewsletterPageVisible(
  onVisible: () => void,
): (() => void) | undefined {
  if (getVisibilityState() === "visible") {
    onVisible();
    return undefined;
  }

  const removeListener = addDocumentListener("visibilitychange", () => {
    if (getVisibilityState() === "visible") {
      removeListener();
      onVisible();
    }
  });
  return removeListener;
}

export function toNewsletterPromoState(
  status: StatusGetResponseOutput | undefined,
): NewsletterPromoState {
  if (!status) {
    return "loading";
  }
  if (!status.subscribed) {
    return "none";
  }
  return status.confirmed ? "confirmed" : "pending";
}
