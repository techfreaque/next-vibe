/** OpenRouter chat routing and request preferences. */

import "server-only";

import type { JSONValue } from "ai";
import { parseJsonData } from "next-vibe/core/utils/json";

import { ROUTE_STALL_HOLD_MS } from "../routing/route-stall-breaker";
import type { ClientPromptCache } from "../wire/prompt-cache";

/** Endpoint slugs paired with the published tariffs in the chat catalog. */
const CATALOG_ENDPOINTS = new Map([
  ["deepseek/deepseek-v4-pro", "siliconflow/fp8"],
  ["deepseek/deepseek-v4.1-flash-1017", "ambient/fp4"],
  ["minimax/minimax-m3.1-flash", "venice"],
  ["qwen/qwen4-35b-a3b", "darkbloom/int4"],
  ["z-ai/glm-5.2", "wafer/us"],
  ["z-ai/glm-5.3-flash", "wafer/us"],
]);

/**
 * Pinned endpoints that answer a video with 404. Sent there, every clip logged
 * the pin as gone and unpinned the model's text requests too.
 */
const CATALOG_ENDPOINTS_WITHOUT_VIDEO = new Set(["darkbloom/int4"]);

function carriesVideo(body: JsonRecord): boolean {
  const messages = body["messages"];
  return (
    isJsonArray(messages) &&
    messages.some(
      (message) =>
        isJsonRecord(message) &&
        isJsonArray(message["content"]) &&
        message["content"].some(
          (part) => isJsonRecord(part) && part["type"] === "video_url",
        ),
    )
  );
}

export function getOpenRouterCatalogEndpoint(
  model: string,
): string | undefined {
  return CATALOG_ENDPOINTS.get(model);
}

/** Ask a pinned endpoint again after this: a host can come back. */
export const GONE_ENDPOINT_REST_MS = 30 * 60 * 1000;
const goneEndpoints = new Map<string, number>();

/** Send `model` to its other hosts for a while: OpenRouter lost its pinned one. */
export function recordGoneCatalogEndpoint(model: string): void {
  goneEndpoints.set(model, Date.now() + GONE_ENDPOINT_REST_MS);
}

/** Test helper: every pinned endpoint is asked again. */
export function clearGoneCatalogEndpoints(): void {
  goneEndpoints.clear();
}

/** Wafer's catalog endpoint for GLM accepts text even though the model supports media. */
export function isOpenRouterTextOnlyCatalogEndpoint(model: string): boolean {
  return (
    model === "z-ai/glm-5.3-flash" &&
    getOpenRouterCatalogEndpoint(model) === "wafer/us"
  );
}

/**
 * OpenRouter model hosts we skip: Google repeatedly drops Grok 4.7 streams
 * with HTTP 502, and Alibaba moderates clips that the other hosts of the
 * open-weight Qwen4 35B describe.
 * Kept with `allow_fallbacks: true` and skipped when a caller pins `order`/`only`.
 */
const DEFAULT_IGNORED_OPENROUTER_HOSTS: Readonly<
  Record<string, readonly string[]>
> = {
  "x-ai/grok-4.7": ["Google"],
  "qwen/qwen4-35b-a3b": ["Alibaba"],
};

declare global {
  // eslint-disable-next-line no-var
  var __vibeOpenRouterHostStalls: Map<string, number> | undefined;
}

const openRouterHostStalls: Map<string, number> =
  (globalThis.__vibeOpenRouterHostStalls ??= new Map<string, number>());

function openRouterHostKey(model: string, host: string): string {
  return `${model}\u0000${host}`;
}

/** Remember an OpenRouter host that interrupted or failed a stream for `model`. */
export function recordOpenRouterHostStall(
  model: string,
  host: string,
  now: number = Date.now(),
): void {
  if (!model || !host) {
    return;
  }
  openRouterHostStalls.set(openRouterHostKey(model, host), now);
}

/** OpenRouter hosts currently skipped for `model` (defaults + active stalls). */
export function ignoredOpenRouterHosts(
  model: string,
  now: number = Date.now(),
): string[] {
  const hosts = new Set<string>(DEFAULT_IGNORED_OPENROUTER_HOSTS[model] ?? []);
  const prefix = `${model}\u0000`;
  for (const [key, stalledAt] of openRouterHostStalls) {
    if (now - stalledAt >= ROUTE_STALL_HOLD_MS) {
      openRouterHostStalls.delete(key);
      continue;
    }
    if (key.startsWith(prefix)) {
      hosts.add(key.slice(prefix.length));
    }
  }
  return [...hosts];
}

/** Test helper: forget recorded dynamic OpenRouter host stalls. */
export function clearOpenRouterHostStalls(): void {
  openRouterHostStalls.clear();
}

const MIN_OPENROUTER_AFFORDABLE_TOKENS = 1024;
const OPENROUTER_AFFORDABLE_TOKENS_PATTERN =
  /You requested up to (\d+) tokens, but can only afford (\d+)/i;

export interface OpenRouterAffordableFit {
  readonly body: JsonRecord;
  readonly requestedTokens: number;
  readonly affordableTokens: number;
  readonly previousMaxTokens: number;
  readonly nextMaxTokens: number;
}

/**
 * Parse OpenRouter's 402 credit-reservation error ("This request requires more
 * credits, or fewer max_tokens. You requested up to 889413 tokens, but can only
 * afford 593838.") and return a copy of `body` fitted inside the provider's
 * stated affordable budget (with a 5% margin for concurrent balance ticks).
 * Returns null when the remaining budget is too small to serve a reply.
 */
export function fitOpenRouterAffordableMaxTokens(
  body: JsonRecord,
  errorText: string,
): OpenRouterAffordableFit | null {
  const match = OPENROUTER_AFFORDABLE_TOKENS_PATTERN.exec(errorText);
  if (!match) {
    return null;
  }
  const requestedTokens = Number(match[1]);
  const affordableTokens = Number(match[2]);
  if (
    !Number.isFinite(requestedTokens) ||
    !Number.isFinite(affordableTokens) ||
    affordableTokens < MIN_OPENROUTER_AFFORDABLE_TOKENS ||
    affordableTokens >= requestedTokens
  ) {
    return null;
  }
  const maxTokensVal = body["max_tokens"];
  const maxCompletionVal = body["max_completion_tokens"];
  const previousMaxTokens =
    typeof maxTokensVal === "number"
      ? maxTokensVal
      : typeof maxCompletionVal === "number"
        ? maxCompletionVal
        : requestedTokens;
  const deficit = requestedTokens - affordableTokens;
  const rawFit = Math.min(affordableTokens, previousMaxTokens - deficit);
  const nextMaxTokens = Math.floor(rawFit * 0.95);
  if (
    nextMaxTokens < MIN_OPENROUTER_AFFORDABLE_TOKENS ||
    nextMaxTokens >= previousMaxTokens
  ) {
    return null;
  }
  const nextBody: JsonRecord = { ...body };
  if (typeof maxTokensVal === "number") {
    nextBody["max_tokens"] = nextMaxTokens;
  }
  if (typeof maxCompletionVal === "number") {
    nextBody["max_completion_tokens"] = nextMaxTokens;
  }
  if (
    typeof maxTokensVal !== "number" &&
    typeof maxCompletionVal !== "number"
  ) {
    nextBody["max_tokens"] = nextMaxTokens;
  }
  return {
    body: nextBody,
    requestedTokens,
    affordableTokens,
    previousMaxTokens,
    nextMaxTokens,
  };
}

export interface JsonRecord {
  [key: string]: JSONValue;
}

export function isJsonRecord(
  value: JSONValue | undefined,
): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isJsonArray(
  value: JSONValue | undefined,
): value is JSONValue[] {
  return Array.isArray(value);
}

/** Parse a JSON string into a typed JSONValue, preserving non-finite numbers (e.g. 1e999 -> Infinity) just like JSON.parse. */
export function parseJsonValue(text: string): JSONValue | undefined {
  try {
    return parseJsonData(text);
  } catch {
    return undefined;
  }
}

/** Chat completion bodies carry `messages`; embeddings/images do not. */
export function isChatCompletionBody(body: JsonRecord): boolean {
  return Array.isArray(body["messages"]);
}

/** Apply the catalog endpoint or price sorting to the request in place. */
export function applyPriceRouting(body: JsonRecord): void {
  const existing = body["provider"];
  const provider: JsonRecord = isJsonRecord(existing) ? { ...existing } : {};
  const endpoint =
    typeof body["model"] === "string" &&
    (goneEndpoints.get(body["model"]) ?? 0) <= Date.now()
      ? getOpenRouterCatalogEndpoint(body["model"])
      : undefined;
  if (
    endpoint &&
    !(CATALOG_ENDPOINTS_WITHOUT_VIDEO.has(endpoint) && carriesVideo(body))
  ) {
    provider["only"] = [endpoint];
  }
  const pinned =
    provider["order"] !== undefined || provider["only"] !== undefined;
  if (!pinned && provider["sort"] === undefined) {
    provider["sort"] = "price";
  }
  if (provider["allow_fallbacks"] === undefined) {
    provider["allow_fallbacks"] = true;
  }
  if (!pinned && typeof body["model"] === "string") {
    const skipped = ignoredOpenRouterHosts(body["model"]);
    if (skipped.length > 0) {
      const ignore = Array.isArray(provider["ignore"])
        ? provider["ignore"].filter((v): v is string => typeof v === "string")
        : [];
      for (const host of skipped) {
        if (!ignore.includes(host)) {
          ignore.push(host);
        }
      }
      provider["ignore"] = ignore;
    }
  }
  body["provider"] = provider;
}

/** Copy of `body` that skips `host` (OpenRouter accepts the display name it reports). */
export function withIgnoredProvider(
  body: JsonRecord,
  host: string,
): JsonRecord {
  const existing = body["provider"];
  const provider: JsonRecord = isJsonRecord(existing) ? { ...existing } : {};
  const ignore = Array.isArray(provider["ignore"])
    ? provider["ignore"].filter((v): v is string => typeof v === "string")
    : [];
  if (!ignore.includes(host)) {
    ignore.push(host);
  }
  provider["ignore"] = ignore;
  return { ...body, provider };
}

/** Both SDK adapters flatten assistant text and omit function-tool cache markers. */
export function applyClientCache(
  body: JsonRecord,
  cache: ClientPromptCache,
): void {
  if (cache.control) {
    body.cache_control = cache.control;
  }
  if (Array.isArray(body.tools)) {
    for (const entry of body.tools) {
      if (
        isJsonRecord(entry) &&
        isJsonRecord(entry.function) &&
        typeof entry.function.name === "string"
      ) {
        const control = cache.tools.get(entry.function.name);
        if (control) {
          entry.cache_control = control;
        }
      }
    }
  }
  if (!Array.isArray(body.messages)) {
    return;
  }
  const system = cache.messages.filter((message) => message.role === "system");
  const users = cache.messages.filter((message) => message.role === "user");
  let systemIndex = 0;
  let userIndex = 0;
  for (const message of body.messages) {
    if (!isJsonRecord(message)) {
      continue;
    }
    const original =
      message.role === "system" || message.role === "developer"
        ? system[systemIndex++]
        : message.role === "user"
          ? users[userIndex++]
          : undefined;
    if (!original) {
      continue;
    }
    const parts = original.content;
    const messageControl = original.providerOptions?.openrouter?.cacheControl;
    if (typeof message.content === "string") {
      const control =
        messageControl ||
        (Array.isArray(parts) && parts.length === 1
          ? parts[0]?.providerOptions?.openrouter?.cacheControl
          : undefined);
      if (control) {
        message.content = [
          { type: "text", text: message.content, cache_control: control },
        ];
        delete message.cache_control;
      }
    } else if (Array.isArray(message.content) && Array.isArray(parts)) {
      for (const [index, wire] of message.content.entries()) {
        const control = parts[index]?.providerOptions?.openrouter?.cacheControl;
        if (isJsonRecord(wire) && control) {
          wire.cache_control = control;
        }
      }
    }
  }
  const assistants = cache.messages.filter(
    (message) => message.role === "assistant",
  );
  let index = 0;
  for (const message of body.messages) {
    if (!isJsonRecord(message) || message.role !== "assistant") {
      continue;
    }
    const parts = assistants[index++]?.content;
    if (!Array.isArray(parts)) {
      continue;
    }
    const textParts = parts.filter((part) => part.type === "text");
    if (
      textParts.some(
        (part) => part.providerOptions?.openrouter?.cacheControl,
      ) &&
      message.content === textParts.map((part) => part.text).join("")
    ) {
      message.content = textParts.map((part) => {
        const control = part.providerOptions?.openrouter?.cacheControl;
        return {
          type: "text",
          text: part.text,
          ...(control ? { cache_control: control } : {}),
        };
      });
    }
    if (Array.isArray(message.tool_calls)) {
      for (const call of message.tool_calls) {
        if (isJsonRecord(call)) {
          const part = parts.find(
            (candidate) =>
              candidate.type === "tool-call" &&
              candidate.toolCallId === call.id,
          );
          const control =
            part?.type === "tool-call"
              ? part.providerOptions?.openrouter?.cacheControl
              : undefined;
          if (control) {
            call.cache_control = control;
          }
        }
      }
    }
  }
}
