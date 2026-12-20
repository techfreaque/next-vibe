import { STORY_IMPORT_MAX_BYTES } from "./constants";

export interface StoryPassage {
  ordinal: number;
  section: string | null;
  startLine: number;
  endLine: number;
  text: string;
}

export interface StoryAnnotation {
  kind: "character" | "relationship" | "worldbuilding" | "timeline";
  key: string;
  value: string;
  line: number;
  excerpt: string;
}

const MAX_PASSAGE_LENGTH = 2400;

export function decodeStoryBytes(bytes: Uint8Array): string | null {
  if (bytes.length === 0 || bytes.length > STORY_IMPORT_MAX_BYTES) {
    return null;
  }
  try {
    // Preserve the BOM and original line endings in the Cortex text file.
    const text = new TextDecoder("utf-8", {
      fatal: true,
      ignoreBOM: true,
    }).decode(bytes);
    return text.includes("\0") || text.trim() === "" ? null : text;
  } catch {
    return null;
  }
}

export function validStoryFilename(name: string): boolean {
  // A file name is a single visible Cortex path segment and an attachment name.
  for (let index = 0; index < name.length; index++) {
    const code = name.charCodeAt(index);
    if (code < 32 || code === 127) {
      return false;
    }
  }
  return (
    /^[^./\\][^/\\]*\.(?:md|markdown|txt)$/iu.test(name) &&
    !name.includes('"') &&
    !name.includes("..") &&
    name === name.trim() &&
    name.isWellFormed()
  );
}

export function parseStory(
  text: string,
  markdown: boolean,
): {
  passages: StoryPassage[];
  annotations: StoryAnnotation[];
} {
  const passages: StoryPassage[] = [];
  const annotations: StoryAnnotation[] = [];
  const lines = text.replace(/^\uFEFF/u, "").split(/\r\n|\n|\r/u);
  let section: string | null = null;
  let startLine = 1;
  let buffer: string[] = [];
  let length = 0;
  let fence: string | undefined;
  let inFrontmatter = markdown && lines[0]?.trimEnd() === "---";

  function flush(): void {
    const passage = buffer.join("\n");
    if (passage.trim()) {
      passages.push({
        ordinal: passages.length,
        section,
        startLine,
        endLine: startLine + buffer.length - 1,
        text: passage,
      });
    }
    buffer = [];
    length = 0;
  }

  for (const [index, rawLine] of lines.entries()) {
    const lineNumber = index + 1;
    const line = rawLine.trim();
    const fenceMarker = markdown
      ? /^ {0,3}(`{3,}|~{3,})(.*)$/u.exec(rawLine)
      : null;
    const marker = fenceMarker?.[1];
    if (fence) {
      if (marker?.startsWith(fence) && !fenceMarker?.[2]?.trim()) {
        fence = undefined;
      }
    } else if (inFrontmatter) {
      if (index > 0 && /^(?:---|\.\.\.)$/u.test(line)) {
        inFrontmatter = false;
      }
    } else if (marker) {
      fence = marker;
    } else {
      const markdownHeading = markdown
        ? /^ {0,3}#{1,6}\s+(.+?)\s*$/u
            .exec(rawLine)?.[1]
            ?.replace(/\s+#+$/u, "")
        : undefined;
      const heading =
        markdownHeading ??
        (/^(?:chapter|scene|prologue|epilogue)(?:\s+.+)?$/iu.test(line)
          ? line
          : undefined);
      if (
        heading ||
        /^(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/u.test(line)
      ) {
        flush();
        section = heading?.slice(0, 180).toWellFormed() ?? section;
      }

      // Explicit assertions are predictable to review and need no inference.
      const [, label, key, value] =
        /^(?:[-*]\s+)?(Character|Relationship|Worldbuilding|Timeline):\s*([^:]{1,120}):\s*(\S.{0,599})$/iu.exec(
          line,
        ) ?? [];
      if (label && key?.trim() && value) {
        const kind = label.toLowerCase();
        if (
          kind === "character" ||
          kind === "relationship" ||
          kind === "worldbuilding" ||
          kind === "timeline"
        ) {
          annotations.push({
            kind,
            key: key.trim(),
            value,
            line: lineNumber,
            excerpt: line,
          });
        }
      }
    }

    if (!line && buffer.length === 0) {
      continue;
    }
    if (!line && length > MAX_PASSAGE_LENGTH / 2) {
      flush();
      continue;
    }
    if (length + rawLine.length + 1 > MAX_PASSAGE_LENGTH) {
      flush();
    }
    if (rawLine.length > MAX_PASSAGE_LENGTH) {
      // Split a long line without breaking surrogate pairs or losing its locator.
      let chunk = "";
      let units = 0;
      for (const point of rawLine) {
        chunk += point;
        units += 1;
        if (units === MAX_PASSAGE_LENGTH / 2) {
          startLine = lineNumber;
          buffer = [chunk];
          flush();
          chunk = "";
          units = 0;
        }
      }
      if (chunk) {
        startLine = lineNumber;
        buffer = [chunk];
        flush();
      }
      continue;
    }
    if (buffer.length === 0) {
      startLine = lineNumber;
    }
    buffer.push(rawLine);
    length += rawLine.length + 1;
  }
  flush();

  return { passages, annotations };
}

export function nextStoryPassages(
  passages: readonly StoryPassage[],
  persisted: number,
  expected: number,
  batchSize: number,
): StoryPassage[] {
  return persisted === expected
    ? passages.slice(persisted, persisted + batchSize)
    : [];
}
