import { z } from "zod";

import { runFetchWorker } from "./fetch-worker";

const httpStatusSchema = z.number().int().min(100).max(599);
const proxyBodyStatusSchema = z.enum(["success", "error", "failed", "failure"]);

// Extract status evidence even when the HTTP status and body disagree.
const proxyStatusSchema = z.object({
  data: proxyBodyStatusSchema.optional().catch(undefined),
  status: proxyBodyStatusSchema.optional().catch(undefined),
  session: z.uuid().optional().catch(undefined),
  error: z.string().max(512).optional().catch(undefined),
  timeElapsed: z.number().nonnegative().optional().catch(undefined),
  solution: z
    .object({
      statusCode: httpStatusSchema.optional().catch(undefined),
      verified: z.boolean().optional().catch(undefined),
      currentUrl: z.string().max(8192).optional().catch(undefined),
    })
    .optional()
    .catch(undefined),
});

const proxyPageSchema = z.object({
  solution: z.object({
    response: z.string().min(1),
    currentUrl: z.string().min(1).optional().catch(undefined),
    statusCode: httpStatusSchema,
  }),
});

export const scrappeyEnvelopeSchema = z.object({
  outcome: z.enum(["decoded", "invalid-json"]),
  status: proxyStatusSchema.optional(),
  page: proxyPageSchema.optional(),
  pageIssues: z.array(z.string()).optional(),
  invalidTargetStatusShape: z
    .enum([
      "missing",
      "numeric-string",
      "other-string",
      "number-outside-schema",
      "other-type",
    ])
    .optional(),
});

type Envelope = z.infer<typeof scrappeyEnvelopeSchema>;

function statusShape(issue: z.core.$ZodIssue): Envelope["invalidTargetStatusShape"] {
  const { input } = issue;
  switch (typeof input) {
    case "undefined":
      return "missing";
    case "string":
      return /^[1-5][0-9]{2}$/.test(input) ? "numeric-string" : "other-string";
    case "number":
      return "number-outside-schema";
    default:
      return "other-type";
  }
}

/** Project the supplier response before any part of it can reach diagnostics. */
export function parseScrappeyBody(raw: string, upstreamOk: boolean): Envelope {
  try {
    const body = JSON.parse(raw);
    const status = proxyStatusSchema.safeParse(body).data;
    if (!upstreamOk) {
      return { outcome: "decoded", status };
    }
    const parsed = proxyPageSchema.safeParse(body, { reportInput: true });
    if (parsed.success) {
      return { outcome: "decoded", status, page: parsed.data };
    }
    const issue = parsed.error.issues.find(
      ({ path }) => path.join(".") === "solution.statusCode",
    );
    return {
      outcome: "decoded",
      status,
      pageIssues: parsed.error.issues.map(
        ({ path }) => path.join(".") || "envelope",
      ),
      invalidTargetStatusShape: issue ? statusShape(issue) : undefined,
    };
  } catch {
    return { outcome: "invalid-json" };
  }
}

// Small bodies carry inexpensive status evidence. Large successful bodies
// contain the fetched HTML and can stall the request thread during JSON.parse.
const INLINE_BODY_LIMIT = 64_000;

export async function decodeScrappeyBody(
  raw: string,
  upstreamOk: boolean,
  deadline: AbortSignal,
): Promise<{
  mode: "inline" | "worker";
  elapsedMs: number;
  envelope: Envelope | undefined;
} | undefined> {
  const large = raw.length > INLINE_BODY_LIMIT;
  // Error bodies can contain arbitrary HTML and proxy credentials.
  if (!upstreamOk && (large || !raw.trimStart().startsWith("{"))) {
    return undefined;
  }
  const start = performance.now();
  const envelope = large
    ? await runFetchWorker(
        "scrappey-response.worker.ts",
        [raw, upstreamOk],
        scrappeyEnvelopeSchema,
        deadline,
      )
    : parseScrappeyBody(raw, upstreamOk);
  return {
    mode: large ? "worker" : "inline",
    elapsedMs: Math.round(performance.now() - start),
    envelope,
  };
}
