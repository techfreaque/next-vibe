/**
 * Details display (chat setting) for the linear view: how thinking blocks
 * and tool calls show.
 *
 * - AUTO (default): every thinking block and tool card on its own, open
 *   while the AI works, folded once the answer follows.
 * - EXPANDED / COLLAPSED: the same cards, forced open or folded.
 * - COMPACT (beta): every run of thinking and tool calls in an assistant turn
 *   folds into ONE row ("Used 3 tools in 14s") that opens into an ordered
 *   timeline, like ChatGPT and Claude.
 *
 * In every mode the answer, tools waiting for the user's confirmation, errors and compaction notices stay outside any fold.
 *
 * Pure helpers (unit tested) + an HMR-stable context so the memoized message
 * components read the setting without prop threading.
 */

import {
  type CompactDisplay,
  DEFAULT_COMPACT_DISPLAY,
} from "next-vibe/core/definition/compact-display";
import type { WidgetData } from "next-vibe/core/utils/json";
import { type Context, createContext, useContext, useMemo } from "react";

import type { ChatMessage, ToolCall } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import {
  DEFAULT_DETAILS_DISPLAY,
  DetailsDisplay,
  type DetailsDisplayValue,
  normalizeDetailsDisplay,
} from "../../../../settings/enum";
import { readStoredChatMediaResult } from "../../../../storage/tool-media-result";
import type { CollapseStateStore } from "../hooks/use-collapse-state";
import { displayReasoningText } from "../reasoning-content";
import { readImageToolRefusal } from "./image-tool-refusal";
import {
  isStillBeingMade,
  isToolDeclined,
  isToolStopped,
} from "./tool-call-result";
import {
  toolNeedsUncensoredConsent,
  toolNeedsVoiceConsent,
} from "./tool-consent";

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
  >(DEFAULT_DETAILS_DISPLAY));

/** The current mode; legacy stored values (HIDDEN) read as AUTO. */
export function useDetailsDisplay(): typeof DetailsDisplayValue {
  return normalizeDetailsDisplay(useContext(DetailsDisplayContext));
}

/** Compact (beta): runs of thinking + tool calls fold into one row per run. */
export function isCompactDisplay(display: typeof DetailsDisplayValue): boolean {
  return display === DetailsDisplay.COMPACT;
}

/**
 * The collapsed state the setting forces on every thinking block and tool
 * card, or null when the automatic behaviour (open while working, folded once
 * content follows) applies. Compact keeps the automatic behaviour for the
 * cards inside its timeline.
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
 * A section the user toggled by hand keeps the user's choice. A tool waiting
 * for confirmation opens regardless (tool-call-renderer / tool-open-state).
 */
export function withDetailsDisplay(
  store: CollapseStateStore,
  display: typeof DetailsDisplayValue,
): CollapseStateStore {
  const forced = getForcedCollapsed(normalizeDetailsDisplay(display));
  if (forced === null) {
    return store;
  }
  return {
    ...store,
    isCollapsed: (key) => store.isCollapsed(key, forced),
  };
}

// ============================================================================
// Thinking extraction
// ============================================================================

export interface SplitThinking {
  /** Reasoning sections in order (an unclosed one while streaming is last). */
  thinking: string[];
  /** True when the last section is still open (<think> without </think>). */
  thinkingOpen: boolean;
  /** The visible text without any reasoning or orphaned tags. */
  text: string;
}

/** True when `text` ends inside an open fenced code block. */
function endsInsideFence(text: string): boolean {
  let open = false;
  for (const line of text.split("\n")) {
    if (/^\s{0,3}(?:```|~~~)/.test(line)) {
      open = !open;
    }
  }
  return open;
}

/**
 * Join the answer text around a reasoning block the model interleaved.
 * The answer tokens carry their own spacing and line breaks, so the halves
 * join as streamed: a blank line in between ended a table or list and split
 * a code block or sentence wherever the model paused to think (compact mode
 * showed the answer broken mid-message). Only a finished sentence followed
 * by a new one on the same line becomes a paragraph break.
 */
export function joinAroundReasoning(before: string, after: string): string {
  if (
    !before.trim() ||
    !after.trim() ||
    /\n[ \t]*$/.test(before) ||
    /^[ \t]*\n/.test(after) ||
    endsInsideFence(before) ||
    /^\s*\|/.test(before.slice(before.lastIndexOf("\n") + 1))
  ) {
    return before + after;
  }
  if (/[.!?:]["')\]]?[ \t]*$/.test(before) && /^[ \t]*\p{Lu}/u.test(after)) {
    return `${before.trimEnd()}\n\n${after.trimStart()}`;
  }
  return before + after;
}

/** Split <think> reasoning from the visible text. */
export function splitThinking(content: string): SplitThinking {
  const thinking: string[] = [];
  const completeRegex = /<think>([\s\S]*?)<\/think>/gi;
  let match: RegExpExecArray | null;
  let text = "";
  let textStart = 0;
  while ((match = completeRegex.exec(content)) !== null) {
    const section = displayReasoningText(match[1]);
    if (section) {
      thinking.push(section);
    }
    text = joinAroundReasoning(text, content.slice(textStart, match.index));
    textStart = match.index + match[0].length;
  }
  text = joinAroundReasoning(text, content.slice(textStart));
  let thinkingOpen = false;
  const open = /<think>([\s\S]*)$/i.exec(text);
  if (open) {
    thinkingOpen = true;
    thinking.push(displayReasoningText(open[1]));
    text = text.slice(0, open.index);
  }
  text = text.replaceAll(/<\/?think>/gi, "").trim();
  return { thinking, thinkingOpen, text };
}

/** Remove reasoning (<think> blocks, an unclosed one while streaming, orphaned tags). */
export function stripThinking(content: string): string {
  return splitThinking(content).text;
}

// ============================================================================
// Files a result stands for
// ============================================================================

const FILE_FIELDS = new Set([
  "imageUrl",
  "videoUrl",
  "audioUrl",
  "downloadUrl",
]);
const MAX_FILE_SEARCH_DEPTH = 6;

interface ResultFileUrl {
  url: string;
  /** Where the tool says the file lies. */
  path: string | undefined;
}

function collectFileUrls(value: WidgetData, depth = 0): ResultFileUrl[] {
  if (
    depth > MAX_FILE_SEARCH_DEPTH ||
    !value ||
    typeof value !== "object" ||
    value instanceof Date
  ) {
    return [];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item) => collectFileUrls(item, depth + 1));
  }
  const path = [value.path, value.savedPath, value.responsePath].find(
    (candidate) => typeof candidate === "string",
  );
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === "string"
      ? FILE_FIELDS.has(key) && child
        ? [{ url: child, path }]
        : []
      : collectFileUrls(child, depth + 1),
  );
}

/** The link of each file the chat's tools made, by name. The newest wins. */
function chatFileEntries(
  messages: readonly Pick<ChatMessage, "metadata">[],
): [string, string][] {
  return messages.flatMap(({ metadata }) => {
    const toolCall = metadata?.toolCall;
    if (!toolCall || toolCall.error) {
      return [];
    }
    return collectFileUrls(toolCall.result).map(
      ({ url, path }): [string, string] => {
        const query = new URLSearchParams(url.split("?")[1]).get("path");
        const location = path ?? query ?? url.split(/[?#]/)[0];
        return [location.split("/").pop() ?? location, url];
      },
    );
  });
}

/** The same map while the files stay the same, however the messages change. */
export function useChatFiles(
  messages: readonly Pick<ChatMessage, "metadata">[],
): ReadonlyMap<string, string> {
  const key = JSON.stringify(chatFileEntries(messages));
  return useMemo(() => new Map<string, string>(JSON.parse(key)), [key]);
}

/** True when the answer itself already shows or links every file of the call. */
export function isResultInText(toolCall: ToolCall, text: string): boolean {
  const urls = collectFileUrls(toolCall.result).map(({ url }) => url);
  return (
    urls.length > 0 &&
    urls.every((url) => {
      const fileName = url.split(/[?#]/)[0].split("/").pop();
      return (
        text.includes(url) ||
        // The name alone is enough for an image: it is its stored file's.
        Boolean(fileName?.includes(".") && text.includes(fileName))
      );
    })
  );
}

// ============================================================================
// Turn segmentation
// ============================================================================

/** The message fields segmentation reads (tests build plain objects). */
export type StepMessage = Pick<
  ChatMessage,
  "id" | "role" | "content" | "metadata" | "createdAt"
>;

export type TurnStep<M extends StepMessage> =
  | {
      kind: "thinking";
      key: string;
      message: M;
      text: string;
      /** The model is still writing this section. */
      isOpen: boolean;
    }
  | { kind: "narration"; key: string; message: M; text: string }
  | { kind: "tool"; key: string; message: M; toolCall: ToolCall };

export type ToolStep<M extends StepMessage> = Extract<
  TurnStep<M>,
  { kind: "tool" }
>;

export type TurnSegment<M extends StepMessage> =
  | {
      kind: "steps";
      key: string;
      /** First message of the run, used as the stable collapse key. */
      anchorId: string;
      steps: TurnStep<M>[];
      /** Calls whose result stands open below the row. */
      open: ToolStep<M>[];
      /** Wall time of the run in ms, null when it cannot be measured. */
      durationMs: number | null;
    }
  /** Visible answer text (reasoning removed) plus generated media and attachments. */
  | { kind: "content"; key: string; message: M; text: string }
  /** A tool that needs the user's confirmation or consent. */
  | { kind: "pendingTool"; key: string; message: M; toolCall: ToolCall }
  | { kind: "error"; key: string; message: M }
  | { kind: "compacting"; key: string; message: M };

/**
 * Short in-between text ("Let me look that up.") folds into the steps when
 * more steps follow. Longer text, several paragraphs, images, tables and code
 * stay visible: they are real output, such as a short story before its picture.
 */
export const MAX_NARRATION_LENGTH = 300;

export function isNarrationText(text: string): boolean {
  if (text.length > MAX_NARRATION_LENGTH || /\n\s*\n/.test(text.trim())) {
    return false;
  }
  // Markdown images, fenced code and tables are output the reader needs.
  return !/!\[[^\]]*\]\(|```|^\s*\|.*\|\s*$/m.test(text);
}

type Atom<M extends StepMessage> =
  | TurnStep<M>
  | { kind: "text"; key: string; message: M; text: string; hasMedia: boolean }
  | Exclude<TurnSegment<M>, { kind: "steps" } | { kind: "content" }>;

/** Keep result cards that need their own renderer when the timeline is hidden. */
export function showsToolInAnswersOnly(toolCall: ToolCall): boolean {
  if (isToolFailed(toolCall) || isToolStopped(toolCall)) {
    return true;
  }
  return Boolean(readStoredChatMediaResult(toolCall)?.transcript);
}

function isStepAtom<M extends StepMessage>(atom: Atom<M>): atom is TurnStep<M> {
  return (
    atom.kind === "thinking" ||
    atom.kind === "tool" ||
    atom.kind === "narration"
  );
}

function toAtoms<M extends StepMessage>(
  messages: readonly M[],
  displayOf: (toolCall: ToolCall) => CompactDisplay,
): Atom<M>[] {
  const atoms: Atom<M>[] = [];
  for (const message of messages) {
    const metadata = message.metadata;
    if (message.role === ChatMessageRole.TOOL) {
      const toolCall = metadata?.toolCall;
      // Synthetic *_gen tool messages exist only for the model's context: the
      // media already shows on the assistant message.
      if (!toolCall || toolCall.toolName.endsWith("_gen")) {
        continue;
      }
      // A call that waits for the person stands open, whatever its definition
      // says and before it is loaded: folding it would stall the turn.
      const needsPerson =
        readImageToolRefusal(toolCall) ||
        toolCall.waitingForConfirmation ||
        toolNeedsUncensoredConsent(toolCall) ||
        toolNeedsVoiceConsent(toolCall);
      if (!needsPerson && displayOf(toolCall) === "hidden") {
        continue;
      }
      atoms.push(
        needsPerson
          ? { kind: "pendingTool", key: message.id, message, toolCall }
          : { kind: "tool", key: message.id, message, toolCall },
      );
      continue;
    }
    if (message.role === ChatMessageRole.ERROR) {
      atoms.push({ kind: "error", key: message.id, message });
      continue;
    }
    if (message.role !== ChatMessageRole.ASSISTANT) {
      continue;
    }
    if (metadata?.isCompacting) {
      atoms.push({ kind: "compacting", key: message.id, message });
      continue;
    }
    const split = splitThinking(message.content ?? "");
    split.thinking.forEach((text, index) => {
      const isOpen = split.thinkingOpen && index === split.thinking.length - 1;
      if (text || isOpen) {
        atoms.push({
          kind: "thinking",
          key: `${message.id}:thinking:${index}`,
          message,
          text,
          isOpen,
        });
      }
    });
    const hasMedia =
      Boolean(metadata?.generatedMedia) ||
      Boolean(metadata?.attachments && metadata.attachments.length > 0);
    if (split.text || hasMedia) {
      atoms.push({
        kind: "text",
        key: `${message.id}:text`,
        message,
        text: split.text,
        hasMedia,
      });
    }
  }
  return atoms;
}

/**
 * Split one assistant turn into what the linear view renders, in order:
 * runs of thinking + tool calls (+ short narration between them) become one
 * "steps" segment; answer text, pending confirmations, errors and compaction
 * notices stay standalone. `displayOf` says what each tool's definition asks.
 */
export function buildTurnSegments<M extends StepMessage>(
  messages: readonly M[],
  displayOf: (toolCall: ToolCall) => CompactDisplay = (): CompactDisplay =>
    DEFAULT_COMPACT_DISPLAY,
): TurnSegment<M>[] {
  const atoms = toAtoms(messages, displayOf);

  // The turn's last text is its answer, even when steps follow it (a silent
  // thread rename, a support form): folding it as narration hid short answers
  // behind the last step row (prod report 2026-12-05).
  let lastTextIndex = -1;
  for (const [index, atom] of atoms.entries()) {
    if (atom.kind === "text") {
      lastTextIndex = index;
    }
  }

  // Narration = short text that more steps follow, before anything standalone,
  // with more text (the answer) still to come.
  const isNarration = (index: number): boolean => {
    const atom = atoms[index];
    if (
      index === lastTextIndex ||
      atom.kind !== "text" ||
      atom.hasMedia ||
      !isNarrationText(atom.text)
    ) {
      return false;
    }
    for (let next = index + 1; next < atoms.length; next++) {
      const later = atoms[next];
      if (isStepAtom(later)) {
        return true;
      }
      if (later.kind !== "text") {
        return false;
      }
    }
    return false;
  };

  const answerText = atoms
    .filter((atom) => atom.kind === "text")
    .map((atom) => (atom.kind === "text" ? atom.text : ""))
    .join("\n");

  const segments: TurnSegment<M>[] = [];
  let run: Extract<TurnSegment<M>, { kind: "steps" }> | null = null;

  for (const [index, atom] of atoms.entries()) {
    const step: TurnStep<M> | null = isStepAtom(atom)
      ? atom
      : atom.kind === "text" && isNarration(index)
        ? {
            kind: "narration",
            key: atom.key,
            message: atom.message,
            text: atom.text,
          }
        : null;

    if (step) {
      if (!run) {
        run = {
          kind: "steps",
          key: `steps:${step.message.id}`,
          anchorId: step.message.id,
          steps: [],
          open: [],
          durationMs: null,
        };
        segments.push(run);
      }
      run.steps.push(step);
      if (
        step.kind === "tool" &&
        displayOf(step.toolCall) === "open" &&
        !isResultInText(step.toolCall, answerText)
      ) {
        run.open.push(step);
      }
      continue;
    }

    if (run) {
      run.durationMs = measureRun(run.steps, atom.message);
    }
    run = null;
    if (atom.kind === "text") {
      segments.push({
        kind: "content",
        key: atom.key,
        message: atom.message,
        text: atom.text,
      });
      continue;
    }
    if (!isStepAtom(atom)) {
      segments.push(atom);
    }
  }
  if (run) {
    run.durationMs = measureRun(run.steps, null);
  }

  return segments;
}

const MIN_MEASURED_MS = 1000;

/**
 * Wall time of a run: from its first message until the message that follows
 * it. When the run's last step shares its message with what follows (thinking
 * and answer in one message) that message's own thinking time is unknown, so
 * the run counts until that message started. Trailing runs sum tool times.
 */
function measureRun<M extends StepMessage>(
  steps: readonly TurnStep<M>[],
  next: M | null,
): number | null {
  const first = steps[0]?.message;
  if (!first) {
    return null;
  }
  if (next) {
    const ms = next.createdAt.getTime() - first.createdAt.getTime();
    return ms >= MIN_MEASURED_MS ? ms : null;
  }
  let ms = 0;
  for (const step of steps) {
    if (step.kind === "tool" && step.toolCall.executionTime) {
      ms += step.toolCall.executionTime;
    }
  }
  return ms >= MIN_MEASURED_MS ? ms : null;
}

// ============================================================================
// Summary + live status
// ============================================================================

export interface StepsSummary {
  thinkingCount: number;
  toolCount: number;
  failedToolCount: number;
  declinedToolCount: number;
  stoppedToolCount: number;
}

/** A tool call that ended in an error (structured error, failed status or error result). */
export function isToolFailed(toolCall: ToolCall): boolean {
  if (isToolDeclined(toolCall) || isToolStopped(toolCall)) {
    return false;
  }
  if (toolCall.error || toolCall.status === "failed") {
    return true;
  }
  const result = toolCall.result;
  return Boolean(
    result &&
    typeof result === "object" &&
    !Array.isArray(result) &&
    !(result instanceof Date) &&
    result.success === false,
  );
}

/** True while the tool still runs (no result, no error, not settled). */
export function isToolRunning(toolCall: ToolCall): boolean {
  if (toolCall.isPartial || toolCall.isInputStreaming) {
    return true;
  }
  return (
    toolCall.result === undefined &&
    !toolCall.error &&
    !toolCall.waitingForConfirmation &&
    !isToolStopped(toolCall) &&
    toolCall.status !== "completed" &&
    toolCall.status !== "failed"
  );
}

export function summarizeSteps<M extends StepMessage>(
  steps: readonly TurnStep<M>[],
): StepsSummary {
  let thinkingCount = 0;
  let toolCount = 0;
  let failedToolCount = 0;
  let declinedToolCount = 0;
  let stoppedToolCount = 0;
  for (const step of steps) {
    if (step.kind === "thinking") {
      thinkingCount++;
    } else if (step.kind === "tool") {
      toolCount++;
      if (isToolFailed(step.toolCall)) {
        failedToolCount++;
      } else if (isToolDeclined(step.toolCall)) {
        declinedToolCount++;
      } else if (
        isToolStopped(step.toolCall) &&
        !isStillBeingMade(step.toolCall)
      ) {
        stoppedToolCount++;
      }
    }
  }
  return {
    thinkingCount,
    toolCount,
    failedToolCount,
    declinedToolCount,
    stoppedToolCount,
  };
}

export type LiveStep<M extends StepMessage> =
  | { kind: "thinking"; snippet: string }
  | { kind: "tool"; toolCall: ToolCall; running: boolean }
  | { kind: "narration"; snippet: string }
  | { kind: "idle"; message: M | null };

const SNIPPET_LENGTH = 140;

/** The last non-empty line, trimmed of markdown bullets/headings, for the one-line live status. */
export function lastLineSnippet(text: string): string {
  const lines = text
    .split("\n")
    .map((line) =>
      line
        .replace(/^\s*(?:[-*+]|\d+[.)]|#{1,6})\s+/, "")
        .replaceAll(/[*_`]/g, "")
        .trim(),
    )
    .filter(Boolean);
  const last = lines.at(-1) ?? "";
  return last.length > SNIPPET_LENGTH
    ? `${last.slice(0, SNIPPET_LENGTH - 1).trimEnd()}…`
    : last;
}

/** What the collapsed row shows while the turn is still working. */
export function getLiveStep<M extends StepMessage>(
  steps: readonly TurnStep<M>[],
): LiveStep<M> {
  // Calls of one step come back in any order: the one still out is the live one.
  const last =
    steps.findLast(
      (step) => step.kind === "tool" && isToolRunning(step.toolCall),
    ) ?? steps.at(-1);
  if (!last) {
    return { kind: "idle", message: null };
  }
  if (last.kind === "thinking") {
    return { kind: "thinking", snippet: lastLineSnippet(last.text) };
  }
  if (last.kind === "narration") {
    return { kind: "narration", snippet: lastLineSnippet(last.text) };
  }
  return {
    kind: "tool",
    toolCall: last.toolCall,
    running: isToolRunning(last.toolCall),
  };
}

/** Split a duration into whole minutes + seconds (at least 1 s). */
export function splitDuration(ms: number): {
  minutes: number;
  seconds: number;
} {
  const total = Math.max(1, Math.round(ms / 1000));
  return { minutes: Math.floor(total / 60), seconds: total % 60 };
}
