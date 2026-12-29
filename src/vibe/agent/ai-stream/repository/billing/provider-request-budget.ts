import "server-only";

import { APICallError } from "@ai-sdk/provider";
import type { FilePart, JSONValue, ModelMessage, TextPart } from "ai";

import {
  isJsonArray,
  isJsonRecord,
  type JsonRecord,
} from "../../providers/openrouter/routing";
import { MAX_INLINE_PROVIDER_JSON_CHARS } from "../../providers/wire/provider-request-json";
import {
  bindProviderRequestBody,
  readProviderRequestBody,
  requestApiProvider,
} from "../../providers/wire/stream-transport";
import {
  estimateRequestMessageTokens,
  estimateRequestSchemaTokens,
  type RequestInputRoute,
} from "../context/request-input";
import {
  minimumOutputTokens,
  promptFitsContextWindow,
} from "../context/token-budget";
import { stepOutputTokenLimit } from "./output-token-limit";

type PhysicalRoute = RequestInputRoute & {
  contextWindow: number;
  maxOutputTokens?: number;
};

function wireContentPart(part: JSONValue): TextPart | FilePart {
  if (isJsonRecord(part)) {
    switch (part["type"]) {
      case "image_url":
        return { type: "file", data: "", mediaType: "image" };
      case "video_url":
        return { type: "file", data: "", mediaType: "video" };
      case "input_audio":
        return { type: "file", data: "", mediaType: "audio" };
      case "file":
        return { type: "file", data: "", mediaType: "application" };
      case "text":
        if (typeof part["text"] === "string") {
          return { type: "text", text: part["text"] };
        }
        break;
    }
  }
  return { type: "text", text: JSON.stringify(part) };
}

function estimateWireInputTokens(
  body: JsonRecord,
  messages: JSONValue[],
  route: PhysicalRoute,
): number {
  let structuredTokens = 0;
  const prompt = messages.map((message): ModelMessage => {
    if (!isJsonRecord(message)) {
      return { role: "user", content: JSON.stringify(message) };
    }
    // Keep tool calls, IDs, names and reasoning sent in the message envelope.
    // Role has turn framing in the shared estimator. Cache hints are transport metadata.
    const { content: wireContent, ...fields } = message;
    const content = wireContent ?? "";
    delete fields["role"];
    delete fields["cache_control"];
    if (Object.keys(fields).length > 0) {
      structuredTokens += estimateRequestSchemaTokens(JSON.stringify(fields));
    }
    return {
      role: "user",
      content: isJsonArray(content)
        ? content.map(wireContentPart)
        : typeof content === "string"
          ? content
          : JSON.stringify(content),
    };
  });
  for (const field of ["tools", "response_format", "prediction"]) {
    const value = body[field];
    if (value !== undefined && value !== null) {
      structuredTokens += estimateRequestSchemaTokens(JSON.stringify(value));
    }
  }
  return estimateRequestMessageTokens(prompt, route) + structuredTokens;
}

export class ProviderRequestContextError extends APICallError {
  constructor(url: string, route: PhysicalRoute, inputTokens: number) {
    super({
      message: "Prepared request exceeds the model's context window",
      url,
      statusCode: 400,
      requestBodyValues: { model: route.providerModel },
      data: { inputTokens, contextWindow: route.contextWindow },
    });
  }
}

export const PROVIDER_REQUEST_CONTEXT_CODE = "context_length_exceeded";

/**
 * Patch root fields in the already parsed JSON, preserving the SDK's large
 * message strings verbatim. Scan quoted strings by jumping between quotes so
 * an image or audio field does not need another full stringify.
 */
function rewriteWireOutputLimit(
  serialized: string,
  outputLimit: number,
  writeLegacy: boolean,
  writeCompletion: boolean,
): string | undefined {
  const structural = /["{}[\],:]/g;
  const replacement = String(outputLimit);
  const chunks: string[] = [];
  let depth = 0;
  let cursor = 0;
  let rootEnd: number | undefined;
  let foundLegacy = false;
  let foundCompletion = false;
  let replacementPending = false;
  let keyExpected = false;
  // The byte jump is useful for large strings. Let the native encoder handle
  // heavily escaped or structurally dense payloads.
  let remainingSearches = 16_384;
  for (
    let match = structural.exec(serialized);
    match;
    match = structural.exec(serialized)
  ) {
    if (--remainingSearches === 0) {
      return undefined;
    }
    const token = match[0];
    if (token === '"') {
      let end = serialized.indexOf('"', match.index + 1);
      while (end !== -1) {
        let slash = end;
        while (serialized[slash - 1] === "\\") {
          slash--;
        }
        if ((end - slash) % 2 === 0) {
          break;
        }
        if (--remainingSearches === 0) {
          return undefined;
        }
        end = serialized.indexOf('"', end + 1);
      }
      if (end === -1) {
        return undefined;
      }
      structural.lastIndex = end + 1;
      if (depth !== 1 || !keyExpected) {
        continue;
      }
      keyExpected = false;
      // These short keys can also be encoded with a Unicode escape.
      const key = serialized.slice(match.index, end + 1);
      const field = key.includes("\\")
        ? String(JSON.parse(key))
        : key.slice(1, -1);
      if (field !== "max_tokens" && field !== "max_completion_tokens") {
        continue;
      }
      const legacy = field === "max_tokens";
      if (legacy ? !writeLegacy : !writeCompletion) {
        continue;
      }
      // Replace the value through the next root delimiter. Strings and
      // nested values are skipped by the same scanner on the next iterations.
      const valueStart = serialized.indexOf(":", end + 1) + 1;
      chunks.push(serialized.slice(cursor, valueStart), replacement);
      cursor = valueStart;
      replacementPending = true;
      if (legacy) {
        foundLegacy = true;
      } else {
        foundCompletion = true;
      }
      continue;
    }
    if (token === "{" || token === "[") {
      depth++;
      keyExpected = depth === 1;
      continue;
    }
    if (token === "}" || token === "]") {
      depth--;
      if (depth === 0) {
        rootEnd = match.index;
      } else {
        continue;
      }
    } else if (token !== "," || depth !== 1) {
      continue;
    }
    if (replacementPending) {
      cursor = match.index;
      replacementPending = false;
    }
    keyExpected = depth === 1;
  }
  if (rootEnd === undefined) {
    return undefined;
  }
  chunks.push(serialized.slice(cursor, rootEnd));
  if (writeLegacy && !foundLegacy) {
    chunks.push(`,"max_tokens":${replacement}`);
  }
  if (writeCompletion && !foundCompletion) {
    chunks.push(`,"max_completion_tokens":${replacement}`);
  }
  chunks.push(serialized.slice(rootEnd));
  return chunks.join("");
}

/**
 * Validate the physical chat payload after SDK and adapter transforms.
 * The transport's existing host attribution selects the alternate route
 * when adapters reuse the primary fetch, even if both use the same model slug.
 */
export function withProviderRequestBudget(
  fetchImpl: typeof fetch,
  primary: PhysicalRoute,
  fallback?: PhysicalRoute,
): typeof fetch {
  const wrapped = (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    if (
      init?.method?.toUpperCase() !== "POST" ||
      typeof init.body !== "string"
    ) {
      return fetchImpl(input, init);
    }
    const body = readProviderRequestBody(init);
    const parsedInit = bindProviderRequestBody(init, init.body, body);
    if (!body || !isJsonArray(body["messages"])) {
      return fetchImpl(input, parsedInit);
    }
    const servingProvider = requestApiProvider(input, primary.apiProvider);
    const route =
      servingProvider === primary.apiProvider
        ? primary
        : fallback?.apiProvider === servingProvider
          ? fallback
          : undefined;
    if (!route || body["model"] !== route.providerModel) {
      return fetchImpl(input, parsedInit);
    }

    const inputTokens = estimateWireInputTokens(body, body["messages"], route);
    const legacy = body["max_tokens"];
    const completion = body["max_completion_tokens"];
    const requestedOutput = Math.min(
      typeof legacy === "number" ? legacy : Infinity,
      typeof completion === "number" ? completion : Infinity,
    );
    const outputLimit = stepOutputTokenLimit(
      route,
      inputTokens,
      requestedOutput,
    );
    const reserve = minimumOutputTokens(
      Math.min(requestedOutput, route.maxOutputTokens ?? Infinity),
    );
    if (!promptFitsContextWindow(inputTokens, route.contextWindow, reserve)) {
      const url = input instanceof Request ? input.url : String(input);
      // No synthetic HTTP response: upstream receipt/charge observers must
      // only see a status if we actually dispatched a request.
      return Promise.reject(
        new ProviderRequestContextError(url, route, inputTokens),
      );
    }
    if (outputLimit === undefined) {
      return fetchImpl(input, parsedInit);
    }
    if (
      requestedOutput === outputLimit &&
      (legacy === undefined || legacy === outputLimit) &&
      (completion === undefined || completion === outputLimit)
    ) {
      return fetchImpl(input, parsedInit);
    }
    const rewritten = { ...body };
    const writeCompletion = completion !== undefined;
    const writeLegacy = legacy !== undefined || !writeCompletion;
    if (writeCompletion) {
      rewritten["max_completion_tokens"] = outputLimit;
    }
    if (writeLegacy) {
      rewritten["max_tokens"] = outputLimit;
    }
    const updatedWire =
      init.body.length > MAX_INLINE_PROVIDER_JSON_CHARS
        ? rewriteWireOutputLimit(
            init.body,
            outputLimit,
            writeLegacy,
            writeCompletion,
          )
        : undefined;
    return fetchImpl(
      input,
      bindProviderRequestBody(
        init,
        updatedWire ?? JSON.stringify(rewritten),
        rewritten,
      ),
    );
  };
  return Object.assign(wrapped, { preconnect: fetchImpl.preconnect });
}
