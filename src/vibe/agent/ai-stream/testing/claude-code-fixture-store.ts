/**
 * Native CLI Fixture Store
 *
 * Deterministic test replay for the Claude Code provider, which uses the
 * Agent SDK's query() and does NOT go through fetch — so the HTTP fixture
 * engine cannot intercept it.
 *
 * Uses the SAME fixture engine as the HTTP path (fetch-cache.ts): the run's
 * single ordinal counter in the fixtures table, the SAME cache folder
 * (the run's prefix), and the SAME `<NNNN>-<instance>-<model>` file stem. The
 * Nth external call of the run — HTTP or Agent-SDK — maps to file N; matching
 * is order-driven, never content-hashed.
 *
 *   - Thread has a fixture prefix + fixture exists → replayed as a
 *     ReadableStream of the recorded stream events.
 *   - Thread has a fixture prefix + no fixture     → real Agent SDK call, parts
 *     collected and written on stream end (unless STRICT).
 *   - Thread has no fixture prefix                 → producer runs directly unless STRICT.
 *
 * Fixture file (same folder + stem as HTTP fixtures, distinct `parts` type):
 *   src/generated/ai-fixtures/http-cache/{prefix}/{NNNN}-{instance}-{model}-res.json
 *   { "type": "parts", "modelId": "...", "parts": [ ... ] }
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import type { JSONValue, LanguageModelV4StreamPart } from "@ai-sdk/provider";
import { z } from "zod";

import type { ToolExecutionContext } from "../../../core/execution-context";
import {
  cacheDir,
  fileStem,
  fixtureScopeOf,
  isFixtureReplayOnly,
  readAndBumpFixture,
  resolveInstanceName,
  slugify,
} from "./fetch-cache";

// ── Types ─────────────────────────────────────────────────────────────────────

interface PartsFixtureFile<Part> {
  type: "parts";
  modelId: string;
  parts: Part[];
}

// A recorded CLI turn contains only the stream parts emitted by the native
// mapper and its tool gateway. Validate files before handing them to the SDK.
const tokenCount = z.number().nonnegative().optional();
const record = z.record(z.string(), z.json());
const nativePart = z.discriminatedUnion("type", [
  z.object({ type: z.literal("stream-start"), warnings: z.tuple([]) }),
  z.object({
    type: z.enum([
      "text-start",
      "text-end",
      "reasoning-start",
      "reasoning-end",
    ]),
    id: z.string(),
  }),
  z.object({
    type: z.enum(["text-delta", "reasoning-delta"]),
    id: z.string(),
    delta: z.string(),
  }),
  z.object({
    type: z.literal("tool-call"),
    toolCallId: z.string(),
    toolName: z.string(),
    input: z.string(),
    providerExecuted: z.boolean().optional(),
    dynamic: z.boolean().optional(),
  }),
  z.object({
    type: z.literal("tool-result"),
    toolCallId: z.string(),
    toolName: z.string(),
    result: z.json().refine((value) => value !== null),
    isError: z.boolean().optional(),
    dynamic: z.boolean().optional(),
  }),
  z.object({ type: z.literal("error"), error: z.json() }),
  z.object({
    type: z.literal("finish"),
    finishReason: z.object({
      unified: z.enum(["stop", "error", "other"]),
      raw: z.string().optional(),
    }),
    usage: z.object({
      inputTokens: z.object({
        total: tokenCount,
        noCache: tokenCount,
        cacheRead: tokenCount,
        cacheWrite: tokenCount,
      }),
      outputTokens: z.object({
        total: tokenCount,
        text: tokenCount,
        reasoning: tokenCount,
      }),
      raw: record.optional(),
    }),
    providerMetadata: z.record(z.string(), record).optional(),
  }),
]);

function isNativePart(
  part: JSONValue,
): part is JSONValue & LanguageModelV4StreamPart {
  return nativePart.safeParse(part).success;
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Parts fixture for any provider that does not go through fetch (Claude Code
 * Agent SDK, native agent CLIs). Same ordinal engine and file stem as HTTP.
 */
export async function withPartsFixture(
  toolExecutionContext: ToolExecutionContext | undefined,
  modelId: string,
  producer: () => Promise<ReadableStream<LanguageModelV4StreamPart>>,
): Promise<ReadableStream<LanguageModelV4StreamPart>> {
  const threadId =
    fixtureScopeOf(toolExecutionContext) ?? toolExecutionContext?.threadId;
  const replayOnly = isFixtureReplayOnly(threadId);
  // No thread → not a fixture run. Read prefix + bump the run's single ordinal
  // in one round-trip (same counter the HTTP engine bumps).
  const fx = threadId ? await readAndBumpFixture(threadId) : null;
  if (!fx) {
    if (replayOnly) {
      return Promise.reject(
        new Error(
          // eslint-disable-next-line i18next/no-literal-string
          `[ClaudeCodeFixture STRICT] No fixture prefix for ${modelId} (thread: ${threadId ?? "none"})`,
        ),
      );
    }
    return producer();
  }

  const instance = await resolveInstanceName();
  const stem = fileStem(instance, slugify(modelId), fx.ordinal);
  const fp = join(cacheDir(slugify(fx.prefix)), `${stem}-res.json`);

  // ── Cache hit ────────────────────────────────────────────────────────────
  if (existsSync(fp)) {
    const fixture = z
      .object({
        type: z.literal("parts"),
        modelId: z.literal(modelId),
        // Older Codex recordings emitted null for tools with no output.
        parts: z.array(
          z
            .json()
            .transform((part) =>
              typeof part === "object" &&
              part !== null &&
              !Array.isArray(part) &&
              part.type === "tool-result" &&
              part.result === null
                ? { ...part, result: "" }
                : part,
            ),
        ),
      })
      .safeParse(JSON.parse(readFileSync(fp, "utf-8")));
    if (fixture.success) {
      const parts: LanguageModelV4StreamPart[] = [];
      for (const part of fixture.data.parts) {
        if (!isNativePart(part)) {
          return Promise.reject(
            new Error(`Invalid native agent fixture: ${stem}`),
          );
        }
        parts.push(part);
      }
      return replayFixture(parts);
    }
    return Promise.reject(new Error(`Invalid native agent fixture: ${stem}`));
  }

  if (replayOnly || !fx.record) {
    return Promise.reject(
      new Error(
        // eslint-disable-next-line i18next/no-literal-string
        `[ClaudeCodeFixture STRICT] No fixture for ${modelId} (context: ${slugify(fx.prefix)}, expected: ${stem}-res.json)`,
      ),
    );
  }

  // ── Cache miss - real call ───────────────────────────────────────────────
  const realStream = await producer();
  return captureAndWrite(realStream, fp, modelId);
}

// ── Internals ─────────────────────────────────────────────────────────────────

function replayFixture<Part>(parts: Part[]): ReadableStream<Part> {
  return new ReadableStream<Part>({
    start(controller) {
      for (const part of parts) {
        controller.enqueue(part);
      }
      controller.close();
    },
  });
}

/**
 * Wrap the real stream with a passthrough that collects all parts and writes
 * the fixture file when the stream ends (in the TransformStream flush()).
 */
function captureAndWrite<Part>(
  source: ReadableStream<Part>,
  fp: string,
  modelId: string,
): ReadableStream<Part> {
  const collected: Part[] = [];

  const transform = new TransformStream<Part, Part>({
    transform(part, controller): void {
      collected.push(part);
      controller.enqueue(part);
    },
    flush(): void {
      const dir = fp.slice(0, fp.lastIndexOf("/"));
      mkdirSync(dir, { recursive: true });
      const fixture: PartsFixtureFile<Part> = {
        type: "parts",
        modelId,
        parts: collected,
      };
      writeFileSync(fp, JSON.stringify(fixture, null, 2), "utf-8");
    },
  });

  return source.pipeThrough(transform);
}
