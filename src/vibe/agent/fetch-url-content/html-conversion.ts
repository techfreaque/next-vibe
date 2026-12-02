import { z } from "zod";

import { runFetchWorker } from "./fetch-worker";

const conversionResult = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), data: z.string() }),
  z.object({ ok: z.literal(false), error: z.string() }),
]);
type ConversionResult = z.infer<typeof conversionResult>;

// Scrappey can spend 75 seconds on its attempts. Keep conversion within the
// remaining tool budget, including time queued behind another parser.
const CONVERSION_BUDGET_MS = 10_000;

export async function convertHtmlInWorker(
  html: string,
  sourceUrl: string,
): Promise<ConversionResult> {
  const deadline = AbortSignal.timeout(CONVERSION_BUDGET_MS);
  const result = await runFetchWorker(
    "html-conversion.worker.ts",
    [html, sourceUrl],
    conversionResult,
    deadline,
  );
  return (
    result ?? {
      ok: false,
      error: deadline.aborted
        ? "HTML conversion timed out"
        : "Failed to convert fetched HTML to Markdown",
    }
  );
}
