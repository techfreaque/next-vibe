/** Shared with the Vite bootstrap, which can run before the logger loads. */
export const CHUNK_RELOAD_KEY = "vibe-chunk-reload";
export const CHUNK_RELOAD_WINDOW_MS = 10 * 60_000;
export const CHUNK_RELOAD_DELAY_MS = 800;
export const CHUNK_LOAD_ERROR_MESSAGE =
  /Loading (CSS )?chunk .+ failed|Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed/i;

/**
 * The browser's own message for a fetch() that got no response: Safari
 * "Load failed", Chrome "Failed to fetch", Firefox "NetworkError when
 * attempting to fetch resource." or, when the response body stream broke
 * mid-read, "Error in input stream" (prod 2026-12-09 14:47 y8dpq1Dm: Firefox
 * 161, client navigation login -> signup, no digest, empty stack).
 */
// "network error" is Chromium's TypeError when a fetch body stream breaks
// after the headers (prod 51c6f3d7: Android Chrome, tab hidden, route data
// fetch into /threads; stack "TypeError: network error" only).
const FETCH_NO_RESPONSE_MESSAGE =
  /^(Load failed|Failed to fetch|Error in input stream|NetworkError when attempting to fetch resource\.?|network error)$/;

/** React Flight closed with pending data. Match React's code at the route boundary. */
export function isRouteFlightConnectionClosed(error: {
  name?: string;
  message?: string;
  digest?: string;
}): boolean {
  return (
    error.name === "Error" &&
    !error.digest &&
    /^Minified React error #412; visit https:\/\/react\.dev\/errors\/412 for the full message\b/.test(
      error.message ?? "",
    )
  );
}

/**
 * A route boundary got the browser's bare fetch failure with no server digest:
 * the navigation's data fetch never got a response (prod _2NFMTj0FPWRG9QZ:
 * iOS Safari, back_forward into /story, "TypeError: Load failed" with no
 * stack and no failed endpoint call). Recovery is the chunk path's single
 * guarded reload; a reload that still fails keeps its error report.
 */
export function isRouteFetchFailure(error: {
  name?: string;
  message?: string;
  digest?: string;
}): boolean {
  return (
    error.name === "TypeError" &&
    !error.digest &&
    FETCH_NO_RESPONSE_MESSAGE.test(error.message ?? "")
  );
}
