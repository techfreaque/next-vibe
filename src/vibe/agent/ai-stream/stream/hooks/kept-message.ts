/**
 * Which messages of this page are stored for the next one (unsent-message.ts).
 *
 * A page that closes during a send ends the request, and its last writes to the
 * browser's storage may never finish. So a closing page leaves the stored copy
 * alone: the next page asks the server and gives text, files and id back.
 */

import { pageLifecycle } from "next-vibe/logger/page-lifecycle";

interface KeptMessage {
  keptAt: number;
  /** Text and every file are stored, not only what fits. */
  whole: boolean;
  /** Ends the lock that tells other pages this one is still sending. */
  release: () => void;
}

const kept = new Map<string, KeptMessage>();

export function noteKeptMessage(messageId: string, message: KeptMessage): void {
  kept.set(messageId, message);
}

export function isKeptByThisPage(messageId: string): boolean {
  return kept.has(messageId);
}

export function releaseKeptMessage(messageId: string): void {
  kept.get(messageId)?.release();
  kept.delete(messageId);
}

/** This page closed while it sent the message: the next one goes on with it. */
export function isLeftToNextPage(
  messageId: string | null | undefined,
  lifecycle = pageLifecycle(),
): boolean {
  const message = messageId ? kept.get(messageId) : undefined;
  return (
    message !== undefined &&
    message.whole &&
    lifecycle.pageUnloadedSince(message.keptAt) !== null
  );
}
