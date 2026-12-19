/**
 * Pre-call context-window refusal: the prompt that is left after compaction
 * and truncation (system prompt, tools and the protected newest user turn)
 * cannot fit the chosen model. Nothing is trimmed from the user's message;
 * the refusal names the models that can read all of it (from the catalog,
 * filtered to what this user may use on this instance), or says that no
 * model can and how to make it fit.
 *
 * Prod 2026-12-15 02:37 (Rt1G8j / LjNDZg): a guest pasted ~229k characters of
 * plain text into UncensoredLM (64K window). The refusal only said "pick a
 * model with a larger context window" without naming one.
 */

import type { ModelMessage } from "ai";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";

import type { AgentEnvAvailability } from "../../../env-availability";
import { formatContextWindow } from "../../../models/context-window";
import {
  ApiProvider,
  getModelPrice,
  isModelProviderAvailable,
  meetsRangeConstraint,
} from "../../../models/models";
import { ContentLevelDB } from "../../../skills/enum";
import type { ChatModelOption } from "../../models";
import { chatModelOptionsPool, isLegacyChatModel } from "../../models";
import {
  CONTEXT_REFUSAL_CAUSES,
  type ContextRefusalCause,
} from "../core/constants";
import { scopedTranslation } from "./i18n";
import { minimumOutputTokens, promptFitsContextWindow } from "./token-budget";

export { CONTEXT_REFUSAL_CAUSES } from "../core/constants";

/** How many models the refusal names. */
const MAX_SUGGESTED_MODELS = 3;

/**
 * Models this user may run here whose window fits `promptTokens` plus the
 * reserved output, one entry per model. Same or less filtered content first
 * (an uncensored chat is not pointed at a mainstream model while an
 * uncensored one fits), then cheapest, one per maker before repeats.
 */
export function findLargerContextModels(params: {
  promptTokens: number;
  current: Pick<ChatModelOption, "id" | "content">;
  user: JwtPayloadType;
  availability: AgentEnvAvailability;
  limit?: number;
}): ChatModelOption[] {
  const { promptTokens, current, user, availability } = params;
  const isAdmin =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  const byId = new Map<string, ChatModelOption>();
  for (const option of chatModelOptionsPool) {
    if (
      option.id === current.id ||
      byId.has(option.id) ||
      isLegacyChatModel(option.id) ||
      option.apiProvider === ApiProvider.NATIVE_AGENT ||
      option.apiProvider === ApiProvider.CLAUDE_CODE ||
      (option.adminOnly === true && !isAdmin) ||
      !isModelProviderAvailable(option, availability) ||
      !promptFitsContextWindow(
        promptTokens,
        option.contextWindow,
        minimumOutputTokens(option.maxOutputTokens),
      )
    ) {
      continue;
    }
    byId.set(option.id, option);
  }
  const keepsContent = (option: ChatModelOption): number =>
    meetsRangeConstraint(
      option.content,
      { min: current.content },
      ContentLevelDB,
    )
      ? 0
      : 1;
  const ranked = [...byId.values()].toSorted(
    (a, b) =>
      keepsContent(a) - keepsContent(b) ||
      getModelPrice(a) - getModelPrice(b) ||
      a.contextWindow - b.contextWindow,
  );
  // One model per maker first: three variants of one model read as one
  // choice, not three.
  const limit = params.limit ?? MAX_SUGGESTED_MODELS;
  const makers = new Set<string>();
  const picked: ChatModelOption[] = [];
  for (const option of ranked) {
    if (picked.length < limit && !makers.has(option.provider)) {
      makers.add(option.provider);
      picked.push(option);
    }
  }
  for (const option of ranked) {
    if (picked.length < limit && !picked.includes(option)) {
      picked.push(option);
    }
  }
  return picked.toSorted((a, b) => ranked.indexOf(a) - ranked.indexOf(b));
}

/** Largest window among the models this user may run here. */
function largestAvailableWindow(
  current: Pick<ChatModelOption, "contextWindow">,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): number {
  const isAdmin =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  let largest = current.contextWindow;
  for (const option of chatModelOptionsPool) {
    if (
      option.contextWindow > largest &&
      !isLegacyChatModel(option.id) &&
      (option.adminOnly !== true || isAdmin) &&
      isModelProviderAvailable(option, availability)
    ) {
      largest = option.contextWindow;
    }
  }
  return largest;
}

export interface AttachedFileSize {
  filename: string;
  /** Characters of the file's text as sent to the model. */
  chars: number;
  tokens: number;
}

const ATTACHED_FILE_HEADER = /^\s*\[File: ([^\]\n]{1,300})\]\n/;

/**
 * The largest attached file in the prompt, from the "[File: name]" text
 * parts convert.ts builds for documents and text files (current message and
 * history). Null when no file text is in the prompt.
 */
export function largestAttachedFile(
  messages: readonly ModelMessage[],
  estimateTokens: (text: string) => number,
): AttachedFileSize | null {
  let largest: { filename: string; text: string } | null = null;
  for (const message of messages) {
    if (message.role !== "user" || typeof message.content === "string") {
      continue;
    }
    for (const part of message.content) {
      if (part.type !== "text") {
        continue;
      }
      const filename = ATTACHED_FILE_HEADER.exec(part.text)?.[1];
      if (filename && (!largest || part.text.length > largest.text.length)) {
        largest = { filename, text: part.text };
      }
    }
  }
  return largest
    ? {
        filename: largest.filename,
        chars: largest.text.length,
        tokens: estimateTokens(largest.text),
      }
    : null;
}

export interface ContextRefusal {
  /** Stable cause id for streamError.cause and the logs. */
  causeKey: ContextRefusalCause;
  /** What the user reads, in their locale. */
  message: TranslatedKeyType;
  suggestedModelIds: string[];
  /** Prompt + reserved output the turn needs (estimate). */
  neededTokens: number;
  largestWindow: number;
}

/** Warning row of a refusal no available model could serve (a product gap). */
export const CONTEXT_REFUSAL_NO_FIT_REPORT =
  "[AI Stream] Refused before the provider call: prompt exceeds the model's context window";

/**
 * Log line of a pre-call refusal. Naming models that can read the whole
 * prompt is the product working (the user switches): a counted outcome
 * carrying the evidence. With no model that fits, the refusal can only say
 * "split it": that stays a warning (prod LjNDZgbvjc7H0XVW reopened on every
 * oversized paste although each refusal named three models that fit).
 */
export function contextRefusalLogEntry(
  refusal: Pick<ContextRefusal, "suggestedModelIds">,
): { level: "info" | "warn"; message: string } {
  return refusal.suggestedModelIds.length > 0
    ? {
        level: "info",
        message: OperationalOutcome.CONTEXT_WINDOW_REFUSED_WITH_SUGGESTIONS,
      }
    : { level: "warn", message: CONTEXT_REFUSAL_NO_FIT_REPORT };
}

/**
 * The refusal for a prompt that does not fit `current`. `promptTokens` is the
 * estimate of everything that would be sent (messages + system + tools).
 */
export function buildContextRefusal(params: {
  promptTokens: number;
  reservedOutputTokens: number;
  current: Pick<ChatModelOption, "id" | "name" | "content" | "contextWindow">;
  hasAttachments: boolean;
  /** The largest attached file's extracted text (largestAttachedFile). */
  largestFile?: AttachedFileSize | null;
  user: JwtPayloadType;
  availability: AgentEnvAvailability;
  locale: CountryLanguage;
}): ContextRefusal {
  const { promptTokens, current, user, availability, locale } = params;
  const { t } = scopedTranslation.scopedT(locale);
  const neededTokens = promptTokens + params.reservedOutputTokens;
  const needed = formatContextWindow(neededTokens, locale);
  // One file alone overflows the window: name it and its size, so the user
  // knows what to cut (prod LjNDZgbvjc7H0XVW 12-19: a workbook extracted to
  // 8.5M characters, about 8.4M tokens).
  const file =
    params.largestFile &&
    params.largestFile.tokens + params.reservedOutputTokens >
      current.contextWindow
      ? {
          file: params.largestFile.filename,
          fileTokens: formatContextWindow(params.largestFile.tokens, locale),
          fileChars: formatContextWindow(params.largestFile.chars, locale),
        }
      : null;
  const suggestions = findLargerContextModels({
    promptTokens,
    current,
    user,
    availability,
  });
  const largestWindow = largestAvailableWindow(current, user, availability);
  if (suggestions.length > 0) {
    const models = new Intl.ListFormat(getLanguageFromLocale(locale), {
      type: "disjunction",
    }).format(suggestions.map((option) => option.name));
    const window = formatContextWindow(current.contextWindow, locale);
    return {
      causeKey: CONTEXT_REFUSAL_CAUSES.switchModel,
      message: file
        ? t("switchModelFile", { ...file, model: current.name, window, models })
        : t("switchModel", { needed, model: current.name, window, models }),
      suggestedModelIds: suggestions.map((option) => option.id),
      neededTokens,
      largestWindow,
    };
  }
  const key = params.hasAttachments || file ? "removeAttachment" : "splitText";
  const maxWindow = formatContextWindow(largestWindow, locale);
  return {
    causeKey: CONTEXT_REFUSAL_CAUSES[key],
    message: file
      ? t("removeAttachmentFile", { ...file, maxWindow })
      : t(key, { needed, maxWindow }),
    suggestedModelIds: [],
    neededTokens,
    largestWindow,
  };
}
