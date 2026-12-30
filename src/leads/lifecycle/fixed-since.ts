/**
 * Fixes a customer who left would have noticed, for "what changed since you
 * left". An entry needs a commit that is live; `date` is its release day.
 * Newest first. A mail names only what came after the reader's plan ended.
 */

export const NOTICEABLE_FIXES = [
  // 90acf70726
  { key: "brokenAnswer", date: "2026-12-30" },
  // ccf4802878
  { key: "lostMessage", date: "2026-12-30" },
] as const;

export type NoticeableFix = (typeof NOTICEABLE_FIXES)[number]["key"];

export function fixedSince(since: Date): NoticeableFix[] {
  const day = since.toISOString().slice(0, 10);
  return NOTICEABLE_FIXES.filter((fix) => fix.date > day).map(({ key }) => key);
}
