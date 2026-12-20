/** Token estimation heuristics for context budgeting. */

import "server-only";

import type { ModelMessage, streamText } from "ai";
import type { CoreTool } from "next-vibe/platforms/ai/tools-loader";
import { z } from "zod";

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { type TokenCalibration, UNCALIBRATED } from "./token-calibration";

/**
 * Token estimation heuristics - the single home for all char-divisor token
 * estimators in ai-stream. Divisors intentionally differ per entry point:
 * each one was tuned for its call site's content mix, and the exact math is
 * preserved so counts don't shift.
 *
 * - estimateChatMessageTokens:   DB ChatMessage[] (pre-conversion) - 3.5/2.5/4 mix
 * - estimateModelMessageTokens:  AI SDK ModelMessage[] - script-aware (char/4 for
 *                                English) with media overheads
 * - estimateInputTokens:         ModelMessage[] + system + tools - 3.5/2.5 mix
 * - estimateTokensFromContext:   aborted-stream billing - flatten all to text, /3.5
 */

/**
 * Chars per token for Latin text with accents (es, de, fr, pl, sk, pt, it).
 * Provider count, 2026-12-08 01:10: Parasail counted 61,441 input tokens for
 * 151,688 chars of Spanish user text plus 25,859 chars of system text, so the
 * Spanish part ran at ~2.67 chars/token. Prod completions (30 days, finish
 * "stop", non-reasoning models) give a median of 3.42 for accented Latin vs
 * 4.22 for plain Latin. 2.7 follows the measured input, the conservative side.
 */
const ACCENTED_LATIN_CHARS_PER_TOKEN = 2.7;
/** Cyrillic, Greek, Hebrew, Arabic: prod completion medians 1.93-2.84. */
const ALPHABET_SCRIPT_CHARS_PER_TOKEN = 2;
/**
 * CJK, kana, Hangul and their punctuation (U+3000-303F, fullwidth forms
 * U+FF00-FFEF): prod completion medians 1.06-1.29.
 */
const CJK_CHARS_PER_TOKEN = 1;
/**
 * Devanagari and other Indic scripts, Thai: no prod sample large enough to
 * measure yet; multilingual tokenizers (GLM, Qwen, Kimi) land at 1.5-3.
 */
const INDIC_CHARS_PER_TOKEN = 1.5;
/**
 * Encoded data pasted as text (base64 images inside an HTML or mail export,
 * hex, keys) splits into far more tokens than words: prod 2026-12-19 17:20
 * (eqEh4C17) GLM 5.3 Flash counted 1,267,882 tokens for 2.1M chars of
 * nearly accent-free ASCII (149 accented letters, 10% digits, 6% spaces,
 * the base64 mix) where the structure count said 636k: 1.66 chars/token.
 */
const ENCODED_CHARS_PER_TOKEN = 1.6;
/**
 * Shortest unbroken run (letters AND digits, plus + / = _ -) counted as
 * encoded data. The 12-19 text averaged 16.5 chars between spaces; a UUID
 * (36) or a hash tokenizes at ~1.6 chars/token too. Prose words never mix
 * digits into 16 chars; the cost of a false hit (a long path segment) is an
 * estimate on the high side, the conservative direction.
 */
const ENCODED_RUN_MIN_CHARS = 16;
/** Accented letters per Latin letter above which text is not English. */
const ACCENTED_LATIN_SHARE = 0.005;

/**
 * Character classes of one text, the inputs of estimateTextTokens. Logged
 * with provider context overflows so the divisors can be checked against the
 * provider's own count.
 */
export type TextComposition = {
  chars: number;
  /** ASCII and accented Latin letters. */
  latinLetters: number;
  accented: number;
  /** Runs of Latin letters (words and identifier pieces). */
  latinWords: number;
  digits: number;
  /** ASCII punctuation and symbols. */
  asciiSymbols: number;
  /**
   * Every other non-ASCII char outside the letter classes (general
   * punctuation, dashes, quotes, arrows, emoji halves). Tokenizers give these
   * a token each or more; counted at one token each, like asciiSymbols.
   */
  otherSymbols: number;
  whitespace: number;
  /**
   * Chars inside encoded runs (base64, hex, tokens): unbroken runs of at
   * least ENCODED_RUN_MIN_CHARS letters, digits and + / = _ - that mix
   * letters and digits. Their letters, words, digits and symbols are NOT in
   * the fields above; they are priced at ENCODED_CHARS_PER_TOKEN.
   */
  encodedRunChars: number;
  /** Cyrillic, Greek, Hebrew, Arabic. */
  alphabet: number;
  indic: number;
  cjk: number;
};

export function emptyTextComposition(): TextComposition {
  return {
    chars: 0,
    latinLetters: 0,
    accented: 0,
    latinWords: 0,
    digits: 0,
    asciiSymbols: 0,
    otherSymbols: 0,
    whitespace: 0,
    encodedRunChars: 0,
    alphabet: 0,
    indic: 0,
    cjk: 0,
  };
}

/** Add the character classes of `text` to `into` (returns `into`). */
export function addTextComposition(
  into: TextComposition,
  text: string,
): TextComposition {
  let inWord = false;
  into.chars += text.length;
  // The current run of encoded-alphabet chars and what it added above.
  let runChars = 0;
  let runLetters = 0;
  let runWords = 0;
  let runDigits = 0;
  let runSymbols = 0;
  const closeRun = (): void => {
    if (runChars >= ENCODED_RUN_MIN_CHARS && runLetters > 0 && runDigits > 0) {
      into.latinLetters -= runLetters;
      into.latinWords -= runWords;
      into.digits -= runDigits;
      into.asciiSymbols -= runSymbols;
      into.encodedRunChars += runChars;
    }
    runChars = 0;
    runLetters = 0;
    runWords = 0;
    runDigits = 0;
    runSymbols = 0;
  };
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    let letter = false;
    let encoded = false;
    if (code < 0x80) {
      const lower = code | 0x20;
      if (lower >= 0x61 && lower <= 0x7a) {
        into.latinLetters++;
        letter = true;
        encoded = true;
        runLetters++;
      } else if (code >= 0x30 && code <= 0x39) {
        into.digits++;
        encoded = true;
        runDigits++;
      } else if (
        code === 0x20 ||
        code === 0x09 ||
        code === 0x0a ||
        code === 0x0d
      ) {
        into.whitespace++;
      } else if (code > 0x20 && code < 0x7f) {
        into.asciiSymbols++;
        if (
          code === 0x2b ||
          code === 0x2f ||
          code === 0x3d ||
          code === 0x5f ||
          code === 0x2d
        ) {
          encoded = true;
          runSymbols++;
        }
      }
    } else if (code >= 0xc0 && code <= 0x24f) {
      into.latinLetters++;
      into.accented++;
      letter = true;
    } else if (
      (code >= 0x370 && code <= 0x52f) ||
      (code >= 0x590 && code <= 0x6ff)
    ) {
      into.alphabet++;
    } else if (
      (code >= 0x900 && code <= 0xdff) ||
      (code >= 0xe00 && code <= 0xe7f)
    ) {
      into.indic++;
    } else if (
      (code >= 0x3000 && code <= 0x30ff) ||
      (code >= 0x3400 && code <= 0x9fff) ||
      (code >= 0xac00 && code <= 0xd7af) ||
      (code >= 0xf900 && code <= 0xfaff) ||
      (code >= 0xff00 && code <= 0xffef)
    ) {
      // CJK punctuation and fullwidth forms ride with the CJK text: prod
      // 2026-12-17 13:01 7wBmL3 (UncensoredLM, Parasail counted at least
      // 49,158 tokens where our pre-call estimate said 42,533) had 12,348
      // chars outside every class, priced at chars/4 as if Latin.
      into.cjk++;
    } else if (code >= 0x80) {
      into.otherSymbols++;
    }
    if (encoded) {
      runChars++;
    } else {
      closeRun();
    }
    if (letter && !inWord) {
      into.latinWords++;
      if (encoded) {
        runWords++;
      }
    }
    inWord = letter;
  }
  closeRun();
  return into;
}

/**
 * Tokens per Latin word in the structure count: English prose runs ~1.2-1.3
 * tokens per word once its punctuation is counted on its own.
 */
const TOKENS_PER_LATIN_WORD = 1.2;

/**
 * Script-aware token estimate from character classes. `latinCharsPerToken`
 * is the call site's divisor for English-like text (kept so English prose
 * counts do not shift). Non-English text tokenizes far denser: a flat
 * chars/4 put a Spanish prompt the provider counted at 61,441 tokens at
 * ~39,400 and let it through a 32,768 window (prod 2026-12-08 01:10, XsqfNF).
 *
 * Text heavy in digits and symbols (tables, logs, code, data dumps) also runs
 * denser than chars/4: Qwen and DeepSeek tokenizers split every digit, and
 * most punctuation is its own token. DeepInfra counted 280,427 tokens for a
 * 862,821-char prompt (3.08 chars/token) that chars/4 put under Qwen3 235B's
 * 262,144 window (prod 2026-12-15 04:45, JV6UvC). So the Latin part is the
 * larger of chars/divisor and a structure count (words x 1.2 + one token per
 * digit and per symbol). Prod single-step first turns, 30 days, minus each
 * model's measured short-prompt overhead: GLM 5.3 168,682 chars = ~46.9k
 * tokens (chars/4: 42.2k, structure: 49.5k), Kimi K3 68,009 chars = ~20.6k
 * (17.0k / 20.2k), GLM 5.3 23,512 chars = ~7.3k (5.9k / 7.9k).
 */
export function estimateCompositionTokens(
  composition: TextComposition,
  latinCharsPerToken: number,
  calibration: TokenCalibration = UNCALIBRATED,
): number {
  const { latinLetters, accented, alphabet, indic, cjk } = composition;
  const latinDivisor =
    latinLetters > 0 && accented / latinLetters >= ACCENTED_LATIN_SHARE
      ? Math.min(latinCharsPerToken, ACCENTED_LATIN_CHARS_PER_TOKEN)
      : latinCharsPerToken;
  const { otherSymbols, encodedRunChars } = composition;
  const rest =
    composition.chars - cjk - indic - alphabet - otherSymbols - encodedRunChars;
  const structureTokens =
    composition.latinWords * TOKENS_PER_LATIN_WORD +
    composition.digits +
    composition.asciiSymbols;
  return Math.ceil(
    Math.max(rest / latinDivisor, structureTokens) * calibration.latin +
      otherSymbols +
      encodedRunChars / ENCODED_CHARS_PER_TOKEN +
      alphabet / ALPHABET_SCRIPT_CHARS_PER_TOKEN +
      (indic / INDIC_CHARS_PER_TOKEN) * calibration.indic +
      cjk / CJK_CHARS_PER_TOKEN,
  );
}

/** Script- and structure-aware token estimate for one text. */
export function estimateTextTokens(
  text: string,
  latinCharsPerToken: number,
  calibration: TokenCalibration = UNCALIBRATED,
): number {
  return estimateCompositionTokens(
    addTextComposition(emptyTextComposition(), text),
    latinCharsPerToken,
    calibration,
  );
}

/** System prompt estimate shared by truncation and the pre-call refusal. */
export function estimateSystemPromptTokens(
  systemPrompt: string,
  calibration: TokenCalibration = UNCALIBRATED,
): number {
  return estimateTextTokens(systemPrompt, 3.5, calibration);
}

/**
 * Calculate total tokens that will be sent in the next request from DB rows.
 * Counts: system prompt + tools + all messages in the chain.
 */
export function estimateChatMessageTokens(
  messages: ChatMessage[],
  systemPrompt: string,
  tools: Parameters<typeof streamText>[0]["tools"],
): number {
  // System prompt tokens - use char/3.5 for structured text (more accurate than char/4)
  const systemTokens = Math.ceil(systemPrompt.length / 3.5);

  // Tools JSON tokens - JSON is dense, use char/2.5 (tools can be VERY large)
  const toolsTokens = tools ? Math.ceil(JSON.stringify(tools).length / 2.5) : 0;

  // Message tokens - different calculation based on content type
  const messageTokens = messages.reduce((sum, msg) => {
    // Text content (may be null for tool messages and some assistant messages)
    const textContent = msg.content ?? "";

    // Tool messages: content is null - actual data is in metadata.toolCall
    // Count both the args and result as JSON (dense, use char/2.5)
    if (msg.role === ChatMessageRole.TOOL) {
      const toolCall = msg.metadata?.toolCall;
      if (toolCall) {
        const toolJson = JSON.stringify({
          args: toolCall.args,
          result: toolCall.result,
        });
        return sum + Math.ceil(toolJson.length / 2.5);
      }
      // Fallback: if content was somehow stored as text
      return sum + Math.ceil(textContent.length / 2.5);
    }

    // Assistant messages may have tool calls in metadata even when content is null
    // (pure tool-call messages with no text)
    if (msg.role === ChatMessageRole.ASSISTANT && msg.metadata?.toolCall) {
      const toolJson = JSON.stringify(msg.metadata.toolCall);
      return (
        sum +
        Math.ceil(textContent.length / 4) +
        Math.ceil(toolJson.length / 2.5)
      );
    }

    // Regular messages (user, assistant text, system, compacting summary)
    return sum + Math.ceil(textContent.length / 4);
  }, 0);

  return systemTokens + toolsTokens + messageTokens;
}

/**
 * Estimate token count for a ModelMessage[] array.
 * Text uses estimateTextTokens with char/4 for English-like text (denser
 * divisors for other scripts); media parts count as fixed overheads.
 * Used for truncation and the pre-call context refusal.
 */
export function estimateModelMessageTokens(
  msgs: ModelMessage[],
  calibration: TokenCalibration = UNCALIBRATED,
): number {
  return msgs.reduce((sum, m) => {
    if (typeof m.content === "string") {
      return sum + estimateTextTokens(m.content, 4, calibration);
    }
    if (!Array.isArray(m.content)) {
      return sum;
    }
    const texts: string[] = [];
    let fixedTokens = 0;
    for (const part of m.content) {
      if (typeof part !== "object") {
        texts.push(JSON.stringify(part));
        continue;
      }
      // Binary file parts (audio/video): count as fixed ~300 token overhead,
      // not the raw bytes (Uint8Array JSON.stringify produces massive output)
      if (part.type === "file" || part.type === "reasoning-file") {
        if (
          part.type === "file" &&
          typeof part.data === "object" &&
          "type" in part.data &&
          part.data.type === "text" &&
          typeof part.data.text === "string"
        ) {
          texts.push(part.data.text);
        } else {
          fixedTokens +=
            part.mediaType === "image" || part.mediaType.startsWith("image/")
              ? 400
              : 300;
        }
        continue;
      }
      if (part.type === "text" || part.type === "reasoning") {
        texts.push(part.text);
        continue;
      }
      if (part.type === "image") {
        // Images: fixed ~400 token overhead
        fixedTokens += 400;
        continue;
      }
      // Tool-result parts may contain file-data (base64 images) in their
      // output.value array. JSON.stringify would include the raw base64 string
      // (~1MB+) causing wildly inflated token estimates and aggressive truncation.
      // Count each file-data entry as ~400 tokens (same as images).
      if (part.type === "tool-result") {
        const output = part.output;
        if (output.type === "content") {
          for (const entry of output.value) {
            if (entry.type === "text") {
              texts.push(entry.text);
            } else if (entry.type === "file" && entry.data.type === "text") {
              texts.push(entry.data.text);
            } else if (
              entry.type.startsWith("image-") ||
              ("mediaType" in entry &&
                entry.mediaType?.split("/")[0] === "image")
            ) {
              fixedTokens += 400;
            } else {
              fixedTokens += 300;
            }
          }
          continue;
        }
        // json output: count the serialized value, not the full part wrapper
        texts.push(
          JSON.stringify("value" in output ? (output.value ?? null) : null),
        );
        continue;
      }
      texts.push(JSON.stringify(part));
    }
    return (
      sum +
      Math.ceil(
        fixedTokens + estimateTextTokens(texts.join(""), 4, calibration),
      )
    );
  }, 0);
}

/**
 * Estimate input token count from a ModelMessage[] array plus system prompt and tools.
 * Used as a fallback when the provider doesn't report real usage in streaming mode
 * (e.g. kimi-k2.6 via Fireworks returns 0 inputTokens in SSE chunks).
 * Uses char/3.5 approximation for text, char/2.5 for dense JSON.
 */
export function estimateInputTokens(
  messages: ModelMessage[],
  systemPrompt: string,
  tools: Record<string, CoreTool> | undefined,
): number {
  const systemTokens = Math.ceil(systemPrompt.length / 3.5);
  const toolsTokens = tools ? Math.ceil(JSON.stringify(tools).length / 2.5) : 0;
  const messagesTokens = messages.reduce((sum, msg) => {
    const { content } = msg;
    if (typeof content === "string") {
      return sum + Math.ceil(content.length / 3.5);
    }
    if (Array.isArray(content)) {
      // A structured image is billed as vision input. A base64 string in
      // ordinary JSON or text is still sent as text and must be counted.
      // Prose parts count like string content (3.5 chars/token); only the
      // serialized JSON of tool parts is dense (2.5). Counting prose at 2.5
      // overstated a 156,726-token Qwen prompt so far that its output budget
      // fell to the 4,096 floor (prod 2026-12-14 yOGZU_).
      let characters = 0;
      let proseCharacters = 0;
      let imageTokens = 0;
      for (const part of content) {
        if (
          part.type === "image" ||
          (part.type === "file" &&
            (part.mediaType === "image" || part.mediaType.startsWith("image/")))
        ) {
          imageTokens += 400;
        } else if (
          part.type === "tool-result" &&
          part.output.type === "content"
        ) {
          characters += part.toolName.length + part.toolCallId.length;
          for (const item of part.output.value) {
            if (item.type === "text") {
              proseCharacters += item.text.length;
            } else if (item.type === "file" && item.data.type === "text") {
              proseCharacters += item.data.text.length;
            } else {
              imageTokens +=
                item.type.startsWith("image-") ||
                ("mediaType" in item &&
                  item.mediaType?.split("/")[0] === "image")
                  ? 400
                  : 300;
            }
          }
        } else if (part.type === "text" || part.type === "reasoning") {
          proseCharacters += part.text.length;
        } else if (part.type === "tool-call" || part.type === "tool-result") {
          characters += JSON.stringify(part).length;
        }
      }
      return (
        sum +
        imageTokens +
        Math.ceil(proseCharacters / 3.5) +
        Math.ceil((characters + Math.max(0, content.length - 1)) / 2.5)
      );
    }
    return sum;
  }, 0);
  return systemTokens + toolsTokens + messagesTokens;
}

/**
 * Flatten a ModelMessage into a plain string the way the model actually sees it.
 * Handles text, tool-call, tool-result, and image content parts.
 * ~3.5 skills per token for English text.
 */
const legacyToolPartSchema = z.looseObject({
  args: z.json().optional(),
  result: z.json().optional(),
});

function flattenMessage(msg: ModelMessage): string {
  const parts: string[] = [];

  // role prefix adds a small overhead
  parts.push(msg.role);

  const { content } = msg;

  if (typeof content === "string") {
    parts.push(content);
  } else if (Array.isArray(content)) {
    for (const part of content) {
      if (part.type === "text") {
        parts.push(part.text);
      } else if (part.type === "tool-call") {
        // tool name + serialized args
        parts.push(part.toolName);
        const legacy = legacyToolPartSchema.safeParse(part);
        if (legacy.success && legacy.data.args !== undefined) {
          parts.push(
            typeof legacy.data.args === "string"
              ? legacy.data.args
              : JSON.stringify(legacy.data.args),
          );
        }
      } else if (part.type === "tool-result") {
        parts.push(part.toolName);
        const legacy = legacyToolPartSchema.safeParse(part);
        if (legacy.success && legacy.data.result !== undefined) {
          parts.push(
            typeof legacy.data.result === "string"
              ? legacy.data.result
              : JSON.stringify(legacy.data.result),
          );
        }
      } else if (
        part.type === "image" ||
        (part.type === "file" &&
          (part.mediaType === "image" || part.mediaType.startsWith("image/")))
      ) {
        // images count as tokens but we can't measure them well - use a fixed overhead
        parts.push("[image]");
      } else if (part.type === "reasoning") {
        parts.push(part.text);
      }
    }
  }

  return parts.join(" ");
}

/**
 * Flatten tool definitions to the text a model sees (name + description).
 * The AI SDK stores parameters as a jsonSchema() wrapper, not a plain object,
 * so we only extract the string fields we can reliably access.
 */
function flattenTools(tools: Record<string, CoreTool>): string {
  const parts: string[] = [];
  for (const [name, tool] of Object.entries(tools)) {
    parts.push(name);
    if (
      "description" in tool &&
      typeof tool.description === "string" &&
      tool.description
    ) {
      parts.push(tool.description);
    }
  }
  return parts.join(" ");
}

/**
 * Estimate token count based on full context.
 * Flattens everything to plain text before measuring, mirroring what the model tokenises.
 * Includes: system prompt + tool definitions (names/descriptions/params) +
 *           full message history (all content parts) + partial AI response so far.
 * Rough approximation: ~3.5 skills per token for English text.
 */
/** Output tokens of `chars` streamed characters (same ratio as the context estimate). */
export function estimateCompletionTokens(chars: number): number {
  return chars > 0 ? Math.ceil(chars / 3.5) : 0;
}

export function estimateTokensFromContext(params: {
  systemPrompt?: string;
  messages?: ModelMessage[];
  tools?: Record<string, CoreTool>;
  aiResponse: string;
}): {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
} {
  const { systemPrompt, messages, tools, aiResponse } = params;

  const systemPromptTokens = systemPrompt
    ? Math.ceil(systemPrompt.length / 3.5)
    : 0;

  const toolsText = tools ? flattenTools(tools) : "";
  const toolsTokens = toolsText ? Math.ceil(toolsText.length / 3.5) : 0;

  const messagesText = messages ? messages.map(flattenMessage).join(" ") : "";
  const messagesTokens = messagesText
    ? Math.ceil(messagesText.length / 3.5)
    : 0;

  const completionTokens = estimateCompletionTokens(aiResponse.length);

  const promptTokens = systemPromptTokens + toolsTokens + messagesTokens;
  const totalTokens = promptTokens + completionTokens;

  return { promptTokens, completionTokens, totalTokens };
}
