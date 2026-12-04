/**
 * Details display (chat setting) for the linear view: how thinking blocks
 * and tool calls show. Pure helpers + an HMR-stable context so the memoized
 * message components read the setting without prop threading.
 */

import type { WidgetData } from "next-vibe/core/utils/json";
import { type Context, createContext, useContext } from "react";

import type { ToolCall } from "../../../../db";
import {
  DetailsDisplay,
  type DetailsDisplayValue,
} from "../../../../settings/enum";
import type { CollapseStateStore } from "../hooks/use-collapse-state";

declare global {
  var __vibeDetailsDisplayContext:
    | Context<typeof DetailsDisplayValue>
    | undefined;
}

// HMR-stable: anchored on globalThis so a module re-evaluation keeps the
// identity the mounted provider holds (see ui/web/hooks/logger-provider.tsx).
export const DetailsDisplayContext: Context<typeof DetailsDisplayValue> =
  (globalThis.__vibeDetailsDisplayContext ??= createContext<
    typeof DetailsDisplayValue
  >(DetailsDisplay.AUTO));

/**
 * The owner did not approve this setting's UI (12-04): it stays hidden and
 * every view renders the default until the reworked display ships.
 */
export const DETAILS_DISPLAY_SETTING_ENABLED = false;

export function useDetailsDisplay(): typeof DetailsDisplayValue {
  const selected = useContext(DetailsDisplayContext);
  return DETAILS_DISPLAY_SETTING_ENABLED ? selected : DetailsDisplay.AUTO;
}

/** Q&A-only reading mode: no thinking, no tool calls. */
export function isQuestionsAndAnswersOnly(
  display: typeof DetailsDisplayValue,
): boolean {
  return display === DetailsDisplay.HIDDEN;
}

/**
 * The collapsed state the setting forces on every section, or null when the
 * automatic behaviour (open while working, folded once content follows) applies.
 */
export function getForcedCollapsed(
  display: typeof DetailsDisplayValue,
): boolean | null {
  switch (display) {
    case DetailsDisplay.EXPANDED:
      return false;
    case DetailsDisplay.COLLAPSED:
      return true;
    default:
      return null;
  }
}

/**
 * Wrap the collapse store so the setting replaces the automatic default.
 * A section the user toggled by hand keeps the user's choice.
 */
export function withDetailsDisplay(
  store: CollapseStateStore,
  display: typeof DetailsDisplayValue,
): CollapseStateStore {
  const forced = getForcedCollapsed(display);
  if (forced === null) {
    return store;
  }
  return {
    ...store,
    isCollapsed: (key) => store.isCollapsed(key, forced),
  };
}

/** Remove reasoning (<think> blocks, an unclosed one while streaming, orphaned tags). */
export function stripThinking(content: string): string {
  return content
    .replaceAll(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<think>[\s\S]*$/i, "")
    .replaceAll(/<\/?think>/gi, "")
    .trim();
}

const MAX_IMAGE_SEARCH_DEPTH = 4;

function collectImageUrls(
  value: WidgetData,
  depth: number,
  out: string[],
): void {
  if (depth > MAX_IMAGE_SEARCH_DEPTH || !value || typeof value !== "object") {
    return;
  }
  if (value instanceof Date) {
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectImageUrls(item, depth + 1, out);
    }
    return;
  }
  for (const [key, child] of Object.entries(value)) {
    if (key === "imageUrl" && typeof child === "string" && child.length > 0) {
      if (!out.includes(child)) {
        out.push(child);
      }
      continue;
    }
    collectImageUrls(child, depth + 1, out);
  }
}

/** Image URLs a tool call produced (e.g. generate_image, also when wrapped by execute-tool). */
export function getToolImageUrls(toolCall: ToolCall): string[] {
  const urls: string[] = [];
  if (toolCall.error || toolCall.result === undefined) {
    return urls;
  }
  collectImageUrls(toolCall.result, 0, urls);
  return urls;
}

/** True when the answer text already shows this image (e.g. a markdown image of the same file). */
export function isImageInText(url: string, text: string): boolean {
  if (!text) {
    return false;
  }
  const fileName = url.split(/[?#]/)[0].split("/").pop();
  return text.includes(url) || Boolean(fileName && text.includes(fileName));
}

export type ToolMessageDisplay =
  | { kind: "tool" }
  | { kind: "images"; imageUrls: string[] }
  | { kind: "none" };

/**
 * What a tool message renders in the given mode.
 * - "tool": the normal tool card
 * - "images": only the generated images, inline (Q&A mode). Images the
 *   answer text already embeds are left out so they do not show twice.
 * - "none": nothing (Q&A mode, no new images)
 * A tool waiting for the user's confirmation always shows: hiding it would
 * stall the turn.
 */
export function getToolMessageDisplay(
  toolCall: ToolCall,
  display: typeof DetailsDisplayValue,
  answerText = "",
): ToolMessageDisplay {
  if (!isQuestionsAndAnswersOnly(display) || toolCall.waitingForConfirmation) {
    return { kind: "tool" };
  }
  const imageUrls = getToolImageUrls(toolCall).filter(
    (url) => !isImageInText(url, answerText),
  );
  return imageUrls.length > 0
    ? { kind: "images", imageUrls }
    : { kind: "none" };
}
