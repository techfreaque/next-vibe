/**
 * Media-Gen Inline Enum Generator
 *
 * Splices LLM-derived model IDs into the `// BEGIN:llm-generated` / `// END:llm-generated`
 * markers inside ImageGenModelId, VideoGenModelId, and MusicGenModelId enums.
 *
 * Called by the price updater after updating chat model output modalities.
 * Models with outputs containing "image" → ImageGenModelId
 * Models with outputs containing "video" → VideoGenModelId
 * Models with outputs containing "audio" → MusicGenModelId
 */

import { readFileSync, writeFileSync } from "node:fs";

import type { Modality } from "../../models/enum";
import type { ModelDefinition } from "../../models/models";

const BEGIN_MARKER =
  "  // BEGIN:llm-generated - do not edit manually, updated by price updater";
const END_MARKER = "  // END:llm-generated";

interface EnumEntry {
  key: string;
  value: string;
}

/** Render the LLM-generated section of a media-gen enum in memory. */
export function generateMediaGenInlineEnumContent(
  source: string,
  modality: Modality,
  chatDefs: Record<string, ModelDefinition>,
  chatEnumEntries: Array<[string, string]>,
): string {
  const begin = source.indexOf(BEGIN_MARKER);
  const end = source.indexOf(END_MARKER);
  if (begin === -1 || end === -1) {
    return source;
  }
  const start = begin + BEGIN_MARKER.length;
  // This is a persisted ID enum. Keep previously published chat-backed
  // entries when a model retires or drops the corresponding output.
  const publishedIds = new Set(
    [...source.slice(start, end).matchAll(/^ {2}\w+ = "([^"]+)",$/gm)].map(
      ([, id]) => id,
    ),
  );
  const entries: EnumEntry[] = [];
  for (const [key, value] of chatEnumEntries) {
    const definition = chatDefs[value];
    if (
      definition &&
      (publishedIds.has(value) ||
        (definition.enabled !== false && definition.outputs.includes(modality)))
    ) {
      entries.push({ key, value });
    }
  }
  const lines = entries.map(({ key, value }) => `  ${key} = "${value}",`);
  const middle = lines.length > 0 ? `\n${lines.join("\n")}\n` : "\n";
  return source.slice(0, start) + middle + source.slice(end);
}

/** Update the LLM-generated section on disk and return whether it changed. */
export function updateMediaGenInlineEnum(
  filePath: string,
  modality: Modality,
  chatDefs: Record<string, ModelDefinition>,
  chatEnumEntries: Array<[string, string]>,
  logger: { info: (msg: string) => void; warn: (msg: string) => void },
): boolean {
  const existing = readFileSync(filePath, "utf-8");
  const updated = generateMediaGenInlineEnumContent(
    existing,
    modality,
    chatDefs,
    chatEnumEntries,
  );
  if (updated === existing) {
    return false;
  }
  writeFileSync(filePath, updated, "utf-8");
  logger.info(`Media-gen ${modality} enum updated in ${filePath}`);
  return true;
}
