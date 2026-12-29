/**
 * Browsers never repeat a failed preload, and Chromium remembers the failure:
 * the first stylesheet that then asks for the file fails as well, without a
 * request, and the next page of the app opens unstyled (prod O9yZK54FYHQoU99a:
 * two preloads lost on a dead connection 83 s after a phone woke).
 */

import { loadStylesheetUnapplied } from "next-vibe/ui/lib/dom";

/** Our own load attempts; their errors are part of the first failure. */
const repairLinks = new WeakSet<EventTarget>();

export function isStylePreloadRepair(target: EventTarget): boolean {
  return repairLinks.has(target);
}

/** A dead connection often lives on for a moment (prod 5c5wZw9HgyCfeLlI). */
const SECOND_TRY_AFTER_MS = 2000;

/**
 * Load the stylesheet so that the page finds it when it needs it, and say
 * whether it arrived. In Chromium the first attempt only takes the remembered
 * failure away.
 */
export async function repairFailedStylePreload(href: string): Promise<boolean> {
  const load = async (): Promise<boolean> =>
    (await loadStylesheetUnapplied(href, (link) => repairLinks.add(link))) ===
    "load";
  if ((await load()) || (await load())) {
    return true;
  }
  await new Promise<void>((resolve) => {
    setTimeout(resolve, SECOND_TRY_AFTER_MS);
  });
  return load();
}
