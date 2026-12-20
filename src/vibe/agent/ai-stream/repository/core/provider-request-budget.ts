import "server-only";

import { APICallError } from "@ai-sdk/provider";
import type { FilePart, JSONValue, ModelMessage, TextPart } from "ai";

import {
  isJsonArray,
  isJsonRecord,
  type JsonRecord,
} from "../../providers/openrouter/routing";
import { requestApiProvider } from "../../providers/shared/stream-transport";
import {
  minimumOutputTokens,
  promptFitsContextWindow,
} from "../context/token-budget";
import { stepOutputTokenLimit } from "./output-token-limit";
import {
  estimateRequestMessageTokens,
  estimateRequestSchemaTokens,
  type RequestInputRoute,
} from "./request-input";

type PhysicalRoute = RequestInputRoute & {
  contextWindow: number;
  maxOutputTokens?: number;
};

const parseWireJson: (body: string) => JSONValue = JSON.parse;

function readWireBody(body: string): JsonRecord | undefined {
  try {
    const parsed = parseWireJson(body);
    return isJsonRecord(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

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
    const body = readWireBody(init.body);
    if (!body || !isJsonArray(body["messages"])) {
      return fetchImpl(input, init);
    }
    const servingProvider = requestApiProvider(input, primary.apiProvider);
    const route =
      servingProvider === primary.apiProvider
        ? primary
        : fallback?.apiProvider === servingProvider
          ? fallback
          : undefined;
    if (!route || body["model"] !== route.providerModel) {
      return fetchImpl(input, init);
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
      return fetchImpl(input, init);
    }
    if (
      requestedOutput === outputLimit &&
      (legacy === undefined || legacy === outputLimit) &&
      (completion === undefined || completion === outputLimit)
    ) {
      return fetchImpl(input, init);
    }
    if (completion !== undefined) {
      body["max_completion_tokens"] = outputLimit;
    }
    if (legacy !== undefined || completion === undefined) {
      body["max_tokens"] = outputLimit;
    }
    return fetchImpl(input, { ...init, body: JSON.stringify(body) });
  };
  return Object.assign(wrapped, { preconnect: fetchImpl.preconnect });
}
