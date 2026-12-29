/**
 * Shared parser for AI/ML API account-level model-family usage-policy
 * restrictions (HTTP 403 `err_trust_provider_closed`, e.g. "Usage policy
 * restriction: access to google models is closed for this account after usage
 * policy violations reported by the provider. Other models remain available.").
 *
 * Used by chat (ai-stream/providers/aiml-api.ts), image generation
 * (image-generation/providers/aimlapi.ts), and video generation
 * (video-generation/providers/aimlapi.ts) so every surface records the same
 * kind of ProviderFamilyHold, fails over multi-route models to another
 * provider, and marks single-route models unavailable before any charge. The
 * hold covers the refused model only: other models of the family the message
 * names are still served (see recordProviderFamilyHold).
 */

import { z } from "zod";

export interface AimlApiFamilyRestriction {
  /** Vendor/family name from the provider message (e.g. "google"), if stated. */
  readonly familyLabel: string | null;
}

const aimlApiRestrictionBodySchema = z.object({
  message: z.string().nullish().catch(null),
  error: z
    .union([
      z.string(),
      z.object({
        message: z.string().nullish().catch(null),
        data: z
          .object({
            kind: z.string().nullish().catch(null),
          })
          .nullish()
          .catch(null),
      }),
    ])
    .nullish()
    .catch(null),
  detail: z
    .union([
      z.string(),
      z.object({
        message: z.string().nullish().catch(null),
      }),
    ])
    .nullish()
    .catch(null),
});

function extractFamilyLabel(text: string): string | null {
  const match = /\baccess to ([a-z0-9._ -]{1,40}?) models? is closed\b/i.exec(
    text,
  );
  const label = match?.[1]?.trim();
  return label ? label : null;
}

function matchesAccountPolicyText(text: string): boolean {
  return (
    /\busage policy restriction:/i.test(text) &&
    /\bfor this account\b/i.test(text) &&
    /\busage policy violations?\b/i.test(text)
  );
}

/**
 * Parse an AI/ML API HTTP 403 response body or error text for an account-level
 * model-family usage policy restriction. Returns null for any other error
 * (including per-prompt content refusals and end-user blocks).
 */
export function parseAimlApiFamilyRestriction(
  status: number | undefined,
  body: string,
): AimlApiFamilyRestriction | null {
  if (status !== 403 || !body) {
    return null;
  }
  let parsed: z.infer<typeof aimlApiRestrictionBodySchema> | undefined;
  try {
    parsed = aimlApiRestrictionBodySchema.safeParse(JSON.parse(body)).data;
  } catch {
    parsed = undefined;
  }
  const errorObj =
    parsed?.error && typeof parsed.error === "object"
      ? parsed.error
      : undefined;
  const detailObj =
    parsed?.detail && typeof parsed.detail === "object"
      ? parsed.detail
      : undefined;
  const candidateMessage =
    errorObj?.message ??
    (typeof parsed?.error === "string" ? parsed.error : null) ??
    detailObj?.message ??
    (typeof parsed?.detail === "string" ? parsed.detail : null) ??
    parsed?.message ??
    body;

  if (errorObj?.data?.kind === "err_trust_provider_closed") {
    return { familyLabel: extractFamilyLabel(candidateMessage) };
  }
  if (matchesAccountPolicyText(candidateMessage)) {
    return { familyLabel: extractFamilyLabel(candidateMessage) };
  }
  return null;
}
