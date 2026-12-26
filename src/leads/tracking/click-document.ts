/**
 * Whether the server can follow a /track link itself, before any page script.
 *
 * The page script used to do it alone: it asked `leads/tracking` for the
 * destination and navigated there. Content blockers match "track" in a URL,
 * so they answered the page's own script chunk with an empty file and the
 * person stayed on the error page (prod KlZ0uDyx1nTT9X85, 2026-12-22). The
 * script's own navigation also cut the chunks the page was still loading
 * (uHVkvhY3ZF2YEMH0).
 *
 * A link with no lead only resolves its destination: nothing is written, so
 * any request may be answered. A mail click is recorded, and mail scanners
 * fetch every link. Browsers send Fetch Metadata with a page navigation and
 * plain HTTP clients do not. Without that proof the page script records the
 * click, as before.
 */
export function canFollowClickOnServer(
  leadId: string | undefined,
  headers: Pick<Headers, "get">,
): boolean {
  if (!leadId) {
    return true;
  }
  return (
    headers.get("sec-fetch-mode") === "navigate" &&
    headers.get("sec-fetch-dest") === "document" &&
    headers.get("sec-purpose") === null
  );
}
