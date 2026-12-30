/**
 * How much of the saved memory one answer may carry. The editor's slider and
 * the prompt builder read the same function, so what the screen says is what
 * is sent. Client-safe.
 */

import { getModelCompactTriggerCap } from "../ai-stream/repository/run-state/constants";

/** Rough size of a token in the notes, as the prompt builder counts them. */
const CHARS_PER_TOKEN = 4;

/** Without a choice of the user: 30,000 characters. */
export const DEFAULT_MEMORY_LIMIT = 7_500;
export const MEMORY_LIMIT_MIN = 500;
export const MEMORY_LIMIT_MAX = 100_000;

/**
 * What every prompt holds before the first message: instructions and, with
 * tools, their descriptions. Production, 2 days until 2026-12-30, first prompt
 * of a chat: half below 17,200 tokens, three quarters below 22,500. Without
 * tools the instructions measure 3,800, and a long skill text comes on top.
 */
const FIXED_PROMPT_TOKENS = { withTools: 20_000, textOnly: 6_000 } as const;

/**
 * Memory gets a quarter of what is left. A summary runs only when it halves
 * the prompt (planMidStreamCompacting): with a quarter for memory it still
 * does at the default conversation length, with 52,000 tokens left for
 * messages, summary and answer. One turn adds 1,500 tokens in the middle and
 * 10,400 in the largest tenth, an answer up to 8,500 (same measurement).
 */
const MEMORY_SHARE = 0.25;

export interface MemoryBudgetModel {
  readonly contextWindow: number;
  readonly apiProvider?: string;
  readonly providerModel?: string;
  readonly supportsTools: boolean;
}

export interface MemoryBudget {
  /** The user's choice, or the default. */
  chosenTokens: number;
  /** What fits beside the instructions, the messages and the answer. */
  maxTokens: number;
  /** What an answer really gets: the choice, held to what fits. */
  usedTokens: number;
}

export function getMemoryBudget({
  memoryLimit,
  conversationLength,
  model,
}: {
  /** Stored choice, null = default. Never changed here, only limited. */
  memoryLimit: number | null | undefined;
  /** Prompt size from which older messages are summarised. */
  conversationLength: number;
  model: MemoryBudgetModel;
}): MemoryBudget {
  const promptLimit = Math.min(
    conversationLength,
    getModelCompactTriggerCap(model),
  );
  const fixed = model.supportsTools
    ? FIXED_PROMPT_TOKENS.withTools
    : FIXED_PROMPT_TOKENS.textOnly;
  const share = Math.floor(((promptLimit - fixed) * MEMORY_SHARE) / 100) * 100;
  const maxTokens = Math.min(
    MEMORY_LIMIT_MAX,
    Math.max(MEMORY_LIMIT_MIN, share),
  );
  const chosenTokens = Math.max(
    MEMORY_LIMIT_MIN,
    memoryLimit ?? DEFAULT_MEMORY_LIMIT,
  );
  return {
    chosenTokens,
    maxTokens,
    usedTokens: Math.min(chosenTokens, maxTokens),
  };
}

/** Characters of one note shown before anything is spent on full texts. */
export const NOTE_START_CHARS = 400;
/** Path and markup of one listed note. */
export const NOTE_ENTRY_CHARS = 30;

export interface MemoryCharBudget {
  /** Everything taken from /memories. */
  memories: number;
  /** The part of it above the default: spent on notes in full. */
  fullText: number;
  documents: number;
  memoriesAndDocuments: number;
}

/**
 * The same budget in characters. Up to the default the notes come with their
 * first lines and passages from documents shrink in step; what goes beyond it
 * opens notes in full.
 */
export function getMemoryCharBudget(
  usedTokens: number = DEFAULT_MEMORY_LIMIT,
): MemoryCharBudget {
  const memories = usedTokens * CHARS_PER_TOKEN;
  const standard = DEFAULT_MEMORY_LIMIT * CHARS_PER_TOKEN;
  const share = Math.min(1, memories / standard);
  const fullText = Math.max(0, memories - standard);
  return {
    memories,
    fullText,
    documents: Math.floor(20_000 * share),
    memoriesAndDocuments: Math.floor(45_000 * share) + fullText,
  };
}

/** The budget in words a person can picture, for the editor. */
export function describeMemoryBudget(usedTokens: number): {
  /** Notes whose first lines fit. */
  notes: number;
  /** Words beyond that, for notes in full. */
  fullWords: number;
} {
  const { memories, fullText } = getMemoryCharBudget(usedTokens);
  const notes = Math.floor(
    (memories - fullText) / (NOTE_START_CHARS + NOTE_ENTRY_CHARS),
  );
  return {
    notes: Math.max(1, notes < 20 ? notes : Math.round(notes / 10) * 10),
    // About six characters a word, the space included.
    fullWords: Math.round(fullText / 6 / 100) * 100,
  };
}
