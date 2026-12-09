/** Strip YAML frontmatter from content to save tokens */
export function stripFrontmatter(content: string): string {
  const match = content.match(/^---\n[\s\S]*?\n---\n?([\s\S]*)$/);
  return match ? (match[1] ?? "").trim() : content;
}

/**
 * Split leading YAML-style frontmatter into simple `key: value` pairs and the
 * markdown body. Lines that are not `key: value` are ignored.
 */
export function splitFrontmatter(content: string): {
  meta: { key: string; value: string }[];
  body: string;
} {
  const match = content.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { meta: [], body: content };
  }
  const meta: { key: string; value: string }[] = [];
  for (const line of (match[1] ?? "").split("\n")) {
    const idx = line.indexOf(":");
    if (idx <= 0) {
      continue;
    }
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();
    if (key) {
      meta.push({ key, value });
    }
  }
  return { meta, body: (match[2] ?? "").trim() };
}

/** Truncate content to a given length, breaking at word boundaries */
export function truncateContent(content: string, maxLength: number): string {
  if (content.length <= maxLength) {
    return content;
  }
  const truncated = content.slice(0, maxLength);
  const lastSpace = truncated.lastIndexOf(" ");
  return `${lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated}…`;
}
