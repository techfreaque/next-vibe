/**
 * What a new page load would interrupt or lose right now. A stale tab
 * (stale-build.ts) only switches to the new build while nothing here is active:
 * no write or upload pending, no AI reply streaming, no audio or video playing
 * (the /media-studio/speech tab is where people listen to their TTS output), no
 * microphone recording or call, no draft that is not stored, no incognito chat.
 *
 * Work that has a clear start and end marks itself (markPageBusy, released
 * when done). State another module already owns is read through a probe
 * (registerPageBusyProbe), so there is one answer and no second copy.
 */

import type { ReloadKeeps } from "next-vibe/ui/lib/dom";

/** Every busy reason, in the fixed order reports use. */
export const PAGE_BUSY_REASONS = [
  "request",
  "ai-stream",
  "media-playing",
  "recording",
  "draft",
  "incognito",
] as const;

export type PageBusyReason = (typeof PAGE_BUSY_REASONS)[number];

const marks = new Map<PageBusyReason, number>();
const probes = new Map<PageBusyReason, Set<() => boolean>>();

/** Marks the page busy until the returned release runs (idempotent). */
export function markPageBusy(reason: PageBusyReason): () => void {
  marks.set(reason, (marks.get(reason) ?? 0) + 1);
  let released = false;
  return (): void => {
    if (released) {
      return;
    }
    released = true;
    const count = (marks.get(reason) ?? 1) - 1;
    if (count <= 0) {
      marks.delete(reason);
    } else {
      marks.set(reason, count);
    }
  };
}

/** Reads busy state another module owns. Returns the unregister function. */
export function registerPageBusyProbe(
  reason: PageBusyReason,
  probe: () => boolean,
): () => void {
  const set = probes.get(reason) ?? new Set<() => boolean>();
  set.add(probe);
  probes.set(reason, set);
  return (): void => {
    set.delete(probe);
  };
}

/** Every reason the page is busy now; empty when nothing is active. */
export function pageBusyReasons(): PageBusyReason[] {
  const reasons = new Set<PageBusyReason>(marks.keys());
  for (const [reason, set] of probes) {
    for (const probe of set) {
      let busy = false;
      try {
        busy = probe();
      } catch {
        // A failing probe cannot prove the page idle.
        busy = true;
      }
      if (busy) {
        reasons.add(reason);
        break;
      }
    }
  }
  return [...reasons];
}

const keepers = new Set<ReloadKeeps>();

/** Names typed text and scroll positions their owner restores by itself. */
export function registerReloadKeeps(keeps: ReloadKeeps): () => void {
  keepers.add(keeps);
  return (): void => {
    keepers.delete(keeps);
  };
}

/** What all owners together restore after a reload. */
export const reloadKeeps: ReloadKeeps = {
  text: (field) => [...keepers].some((keeps) => keeps.text(field)),
  scroll: (panel) => [...keepers].some((keeps) => keeps.scroll(panel)),
};

export function isPageBusy(): boolean {
  return pageBusyReasons().length > 0;
}

export function resetPageBusyForTests(): void {
  marks.clear();
  probes.clear();
  keepers.clear();
}
