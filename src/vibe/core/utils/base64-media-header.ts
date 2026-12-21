const BASE64_MEDIA_HEADER =
  /^data:([a-z0-9.+-]+\/[a-z0-9.+-]+)(?:;[^;,]+)*;base64$/i;

/** Locate an inline media payload without passing the payload to the regex. */
export function base64MediaHeader(
  uri: string,
): { mimeType: string; payloadOffset: number } | null {
  const comma = uri.indexOf(",");
  if (comma < 0 || comma + 1 === uri.length) {
    return null;
  }
  const header = BASE64_MEDIA_HEADER.exec(uri.slice(0, comma));
  if (
    !header?.[1] ||
    header[0].length !== comma ||
    !/./.test(uri[comma + 1] ?? "")
  ) {
    return null;
  }
  return { mimeType: header[1], payloadOffset: comma + 1 };
}
