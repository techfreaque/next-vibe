import "server-only";

import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { z } from "zod";

import { ownServerHeaders } from "../../ai-stream/providers/own-server";
import type { OwnServersT } from "./i18n";

const LIST_TIMEOUT_MS = 15_000;
/** Loading a large model into memory can take a minute. */
const ANSWER_TIMEOUT_MS = 90_000;
const DEFAULT_CONTEXT = 32_768;
/** A red square of 32 x 32 pixels. */
const TEST_IMAGE =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAKklEQVR42mO4IydHU8QwasGoBaMWjFowasGoBaMWjFowasGoBaMWDBULAJI2YD30P/0LAAAAAElFTkSuQmCC";

const listSchema = z.object({
  data: z.array(
    z.object({
      id: z.string().min(1),
      /** vLLM and SGLang */
      max_model_len: z.number().nullish(),
      /** OpenRouter and other resellers */
      context_length: z.number().nullish(),
      /** LM Studio */
      max_context_length: z.number().nullish(),
    }),
  ),
});

const answerSchema = z.object({
  choices: z.array(z.object({ message: z.object({}).loose() })).min(1),
});

export interface OwnServerAddress {
  baseUrl: string;
  apiKey: string | null;
}

export interface OfferedModel {
  id: string;
  contextWindow: number;
}

export interface ModelAbilities {
  usesTools: boolean;
  readsImages: boolean;
}

/** The address requests are appended to, or null when it is none. */
export function normalizeServerAddress(input: string): string | null {
  const typed = input.trim();
  const parsed = z
    .url({ protocol: /^https?$/ })
    .safeParse(/^[a-z]+:\/\//i.test(typed) ? typed : `http://${typed}`);
  if (!parsed.success) {
    return null;
  }
  const url = new URL(parsed.data);
  const path = url.pathname
    .replace(/\/(chat\/completions|models)\/?$/, "")
    .replace(/\/+$/, "");
  return `${url.origin}${path}`;
}

/** What the server says went wrong, short enough for one line. */
async function serverWords(response: Response): Promise<string> {
  const text = await response.text().catch(() => "");
  const message = /"message"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(text)?.[1];
  return `${response.status} ${(message ?? text).replaceAll(/\s+/g, " ").slice(0, 200)}`.trim();
}

/** Say no more than "no answer", which the message says already. */
const NO_ANSWER_CODES: ReadonlySet<string> = new Set([
  "ECONNREFUSED",
  "ConnectionRefused",
  "ENOTFOUND",
  "ETIMEDOUT",
]);

/** The short code an administrator can look up, such as CERT_HAS_EXPIRED. */
function failureCode(error: Error): string {
  const code = "code" in error ? error.code : undefined;
  return typeof code === "string" && !NO_ANSWER_CODES.has(code)
    ? `(${code})`
    : "";
}

async function readModels(
  { baseUrl, apiKey }: OwnServerAddress,
  t: OwnServersT,
): Promise<ResponseType<OfferedModel[]>> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API (the administrator's own server)
    const response = await fetch(`${baseUrl}/models`, {
      headers: ownServerHeaders(apiKey),
      signal: AbortSignal.timeout(LIST_TIMEOUT_MS),
    });
    if (response.status === 401 || response.status === 403) {
      return fail({
        message: t(apiKey ? "errors.rejected" : "errors.keyNeeded"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const list = response.ok
      ? listSchema.safeParse(await response.json().catch(() => null))
      : null;
    if (!list?.success) {
      return fail({
        message: t("errors.noList", { address: baseUrl }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    return success(
      list.data.data.map((model) => ({
        id: model.id,
        contextWindow:
          model.max_model_len ??
          model.context_length ??
          model.max_context_length ??
          DEFAULT_CONTEXT,
      })),
    );
  } catch (error) {
    return fail({
      message: t("errors.unreachable", {
        address: baseUrl,
        detail: failureCode(parseError(error)),
      }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
}

/** The models a server offers. An address without /v1 is tried with it too. */
export async function askServer(
  address: OwnServerAddress,
  t: OwnServersT,
): Promise<ResponseType<{ baseUrl: string; models: OfferedModel[] }>> {
  const candidates = /\/v\d+$/.test(address.baseUrl)
    ? [address.baseUrl]
    : [`${address.baseUrl}/v1`, address.baseUrl];
  let refusal: ResponseType<OfferedModel[]> | undefined;
  for (const baseUrl of candidates) {
    const models = await readModels({ ...address, baseUrl }, t);
    if (models.success) {
      return success({ baseUrl, models: models.data });
    }
    refusal ??= models;
  }
  return refusal && !refusal.success
    ? refusal
    : fail({
        message: t("errors.noList", { address: address.baseUrl }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
}

/**
 * Asks a model one short question, then whether the server takes tools and
 * pictures for it. Nobody has to look that up in a manual.
 */
export async function tryModel(
  { baseUrl, apiKey }: OwnServerAddress,
  model: { id: string; name: string },
  t: OwnServersT,
): Promise<ResponseType<ModelAbilities>> {
  const ask = async (
    content:
      | string
      | (
          | { type: "text"; text: string }
          | {
              type: "image_url";
              image_url: { url: string };
            }
        )[],
    tools?: readonly {
      type: "function";
      function: {
        name: string;
        description: string;
        parameters: { type: "object"; properties: Record<string, never> };
      };
    }[],
  ): Promise<string | null> => {
    try {
      // oxlint-disable-next-line restricted/no-raw-fetch -- external API (the administrator's own server)
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: ownServerHeaders(apiKey),
        body: JSON.stringify({
          model: model.id,
          messages: [{ role: "user", content }],
          max_tokens: 16,
          ...(tools && { tools }),
        }),
        signal: AbortSignal.timeout(ANSWER_TIMEOUT_MS),
      });
      if (!response.ok) {
        return await serverWords(response);
      }
      const answer = answerSchema.safeParse(
        await response.json().catch(() => null),
      );
      return answer.success ? null : String(response.status);
    } catch (error) {
      return failureCode(parseError(error));
    }
  };
  const failure = await ask("Reply with the word OK.");
  if (failure !== null) {
    return fail({
      message: t("errors.noAnswer", { model: model.name, detail: failure }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  const [tools, images] = await Promise.all([
    ask("What time is it?", [
      {
        type: "function",
        function: {
          name: "get_time",
          description: "Current time",
          parameters: { type: "object", properties: {} },
        },
      },
    ]),
    ask([
      { type: "text", text: "Which colour is this?" },
      { type: "image_url", image_url: { url: TEST_IMAGE } },
    ]),
  ]);
  return success({ usesTools: tools === null, readsImages: images === null });
}
