/** What the run writes itself: the person reads it, the model need not. */
export const DREAM_LOG = "/documents/dream-log";
/**
 * Lines from mails, pages and answers, each with its source. Not under
 * /memories: there stands what the person said themselves.
 */
export const FROM_OTHERS = "/documents/from-others.md";

/** Written by the run itself. */
export function isRunFile(path: string): boolean {
  return path === FROM_OTHERS || path.startsWith(`${DREAM_LOG}/`);
}
