/**
 * `URL.parse()` without the static method. Safari before 18 (iOS 17) and
 * Chrome before 126 have no `URL.parse`, so code that runs in the browser
 * must not call it: prod 2026-12-09 Pgw4yk/hEebbH, iOS 17.6 on /create/image
 * and the chat attachment list crashed with "URL.parse is not a function".
 * Returns null for anything the URL parser rejects, like `URL.parse`.
 */
export function parseUrl(input: string, base?: string): URL | null {
  try {
    return base === undefined ? new URL(input) : new URL(input, base);
  } catch {
    return null;
  }
}
