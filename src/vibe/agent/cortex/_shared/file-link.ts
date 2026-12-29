/**
 * Links between files (pure, client-safe). A note points at a file by its id:
 * `[Mira, red coat](cortex:<id>)`, with `!` in front to show it. The text is
 * for people and the id is what counts, so the link survives a move or a new
 * name. cortex-read and cortex-save-media return the ready link.
 */
const LINK =
  /\bcortex:([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\b/gi;

/** The file ids a text points at, each once. */
export function linkedFileIds(text: string): string[] {
  return [
    ...new Set([...text.matchAll(LINK)].map((match) => match[1].toLowerCase())),
  ];
}

/** The id when `value` is a bare target or a single Cortex Markdown link. */
export function linkedFileId(value: string): string | null {
  const trimmed = value.trim();
  const target = /^!?\[[^\]\n]*\]\((cortex:[^)]+)\)$/i.exec(trimmed)?.[1];
  const candidate = (target ?? trimmed).toLowerCase();
  const [id] = linkedFileIds(candidate);
  return id && candidate === `cortex:${id}` ? id : null;
}

export function fileLink(id: string, label: string, isShown: boolean): string {
  const text = label
    .replaceAll(/[[\]\n]/g, " ")
    .trim()
    .slice(0, 120);
  return `${isShown ? "!" : ""}[${text}](cortex:${id})`;
}
