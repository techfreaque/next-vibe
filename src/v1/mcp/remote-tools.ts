/**
 * The tools that run at the service: media generation and editing, model and
 * voice lists, ai-run. Listed without a key, run with the person's own one.
 */

import { existsSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";

import { type WidgetData, WidgetDataSchema } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { z } from "zod";

import { PRICE_CONFIRMATION_REQUIRED } from "@/v1/shared/constants";

import { keysPageUrl, PACKAGE_LOCALE, settings } from "./constants";

const LIST_TTL_MS = 10 * 60_000;
const LIST_TIMEOUT_MS = 15_000;
const MAX_FILE_BYTES = 20 * 1024 * 1024;

/** Only these leave the computer. Any other path stays the text it is. */
const MEDIA_TYPES: Readonly<Record<string, string>> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  m4a: "audio/mp4",
  ogg: "audio/ogg",
  flac: "audio/flac",
};

const toolSchema = z.object({
  name: z.string(),
  description: z.string(),
  input_schema: z.looseObject({
    properties: z
      .record(z.string(), z.looseObject({ description: z.string().optional() }))
      .default({}),
    required: z.array(z.string()).optional(),
  }),
});
const listSchema = z.object({ data: z.array(toolSchema) });
export type RemoteTool = z.infer<typeof toolSchema>;

const answerSchema = z.union([
  z.object({ result: WidgetDataSchema, credits_charged: z.number() }),
  z.object({
    error: z.object({
      message: z.string(),
      code: z.string().nullable(),
      credits: z.number().optional(),
    }),
  }),
]);

export type RemoteAnswer =
  | { kind: "done"; result: WidgetData; credits: number }
  | { kind: "price"; credits: number }
  | { kind: "failed"; message: string };

let cache: { until: number; tools: RemoteTool[] } | undefined;

function endpointUrl(): string {
  return `${settings.serviceUrl()}/api/${PACKAGE_LOCALE}/v1/tools`;
}

/** Null when the service does not answer: the local tools work without it. */
export async function listRemoteTools(): Promise<RemoteTool[] | null> {
  if (cache && cache.until > Date.now()) {
    return cache.tools;
  }
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API
    const response = await fetch(endpointUrl(), {
      signal: AbortSignal.timeout(LIST_TIMEOUT_MS),
    });
    const list = listSchema.safeParse(await response.json());
    if (!list.success) {
      return cache?.tools ?? null;
    }
    cache = { until: Date.now() + LIST_TTL_MS, tools: list.data.data };
    return cache.tools;
  } catch {
    return cache?.tools ?? null;
  }
}

/** The file a text names, or null. Only whole absolute paths count. */
function localPath(text: string): string | null {
  if (/^file:\/\//i.test(text)) {
    return fileURLToPath(text);
  }
  if (text.startsWith("~/")) {
    return homedir() + text.slice(1);
  }
  return /^(\/|[A-Za-z]:[\\/])[^\n]+$/.test(text) ? text : null;
}

/** A picture, sound or video on this machine goes along as its bytes. */
async function withLocalFile(value: WidgetData): Promise<WidgetData> {
  if (Array.isArray(value)) {
    return Promise.all(value.map(withLocalFile));
  }
  if (value && typeof value === "object" && !(value instanceof Date)) {
    return Object.fromEntries(
      await Promise.all(
        Object.entries(value).map(
          async ([key, item]) => [key, await withLocalFile(item)] as const,
        ),
      ),
    );
  }
  const path = typeof value === "string" ? localPath(value.trim()) : null;
  const mimeType = path
    ? MEDIA_TYPES[extname(path).slice(1).toLowerCase()]
    : undefined;
  if (!path || !mimeType || !existsSync(path)) {
    return value;
  }
  const { size } = await stat(path);
  if (size > MAX_FILE_BYTES) {
    return value;
  }
  return `data:${mimeType};base64,${(await readFile(path)).toString("base64")}`;
}

export function missingKeyMessage(tool: string): string {
  return [
    `${tool} runs at ${settings.serviceUrl()} and needs your own API key.`,
    `Create one at ${keysPageUrl()} (API access comes with any purchase),`,
    "then set it as UNBOTTLED_API_KEY in the env block of this MCP server and restart the client.",
    "The browser and desktop tools work without a key.",
  ].join(" ");
}

export async function runRemoteTool(params: {
  tool: string;
  input: Record<string, WidgetData>;
  maxCredits: number;
  apiKey: string;
  signal: AbortSignal;
}): Promise<RemoteAnswer> {
  const { tool, input, maxCredits, apiKey, signal } = params;
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API
    const response = await fetch(endpointUrl(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        tool,
        input: await withLocalFile(input),
        max_credits: maxCredits,
      }),
      signal,
    });
    const text = await response.text();
    const answer = answerSchema.safeParse(parseJson(text));
    if (!answer.success) {
      return {
        kind: "failed",
        message: `${settings.serviceUrl()} answered HTTP ${String(response.status)} without a readable result. Check the usage page before you run a paid call again.`,
      };
    }
    if ("result" in answer.data) {
      const { result, credits_charged: credits } = answer.data;
      return { kind: "done", result, credits };
    }
    const { error } = answer.data;
    if (
      error.code === PRICE_CONFIRMATION_REQUIRED &&
      error.credits !== undefined
    ) {
      return { kind: "price", credits: error.credits };
    }
    return { kind: "failed", message: error.message };
  } catch (error) {
    return {
      kind: "failed",
      message: `${settings.serviceUrl()} did not answer: ${parseError(error).message}. A paid call may still have run. Check the usage page before you repeat it.`,
    };
  }
}

function parseJson(text: string): WidgetData {
  try {
    return WidgetDataSchema.parse(JSON.parse(text));
  } catch {
    return null;
  }
}
