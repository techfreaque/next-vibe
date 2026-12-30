/** Addresses of the diary, without a locale. Pure and client-safe. */

export const DIARY_PATH = "/story/diary";
export const DIARY_FEED_PATH = "/diary.xml";

export function diaryEntryPath(date: string): string {
  return `${DIARY_PATH}/${date}`;
}

/** List address of a page; the first page has no parameter. */
export function diaryListPath(page: number): string {
  return page > 1 ? `${DIARY_PATH}?page=${page}` : DIARY_PATH;
}
