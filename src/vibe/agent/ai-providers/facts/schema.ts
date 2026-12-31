import { ISO_COUNTRY_CODES } from "next-vibe/core/i18n/core/config";
import { z } from "zod";

export const AGREEMENT_STATES = ["none", "requested", "signed"] as const;

const isCountry = (value: string): boolean =>
  ISO_COUNTRY_CODES.some((code) => code === value);

/** What the administrator entered. Null: not entered, and shown as that. */
export const providerFactsSchema = z.object({
  /** Env key of a known provider, or the id of an own server. */
  provider: z.string().min(1),
  country: z.string().refine(isCountry).nullable(),
  agreement: z.enum(AGREEMENT_STATES).nullable(),
  agreementDate: z.iso.date().nullable(),
  agreementUrl: z
    .url({ protocol: /^https?$/ })
    .max(2000)
    .nullable(),
  note: z.string().max(1000).nullable(),
});
export type ProviderFacts = z.infer<typeof providerFactsSchema>;
