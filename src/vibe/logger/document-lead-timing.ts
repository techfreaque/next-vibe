export const DOCUMENT_LEAD_TIMING_METRIC = "vibe-document-lead";
export const DOCUMENT_LEAD_HEADER = "x-vibe-document-lead";

const documentLeadStates = [
  "cookie-set",
  "cookie-present",
  "degraded",
  "no-cookie",
] as const;

/** A reported document observation, never evidence of request identity. */
export function readDocumentLeadState(
  value: string | null | undefined,
): (typeof documentLeadStates)[number] | null {
  return documentLeadStates.find((state) => state === value) ?? null;
}
