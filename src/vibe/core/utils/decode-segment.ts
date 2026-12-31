/**
 * Decode a percent-encoded part of an address. A part that does not decode
 * (`100%`, `%C0%A7`) comes back as written, so the lookup behind it answers
 * "not found" instead of throwing a URIError.
 */
export function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/**
 * The same path with every part that does not decode escaped as plain text.
 * Next answers an address it cannot decode with a bare 500 in production, a
 * valid one that no route serves with the 404 page.
 */
export function decodablePath(pathname: string): string {
  return pathname
    .split("/")
    .map((segment) => {
      try {
        decodeURIComponent(segment);
        return segment;
      } catch {
        return segment.replaceAll("%", "%25");
      }
    })
    .join("/");
}
