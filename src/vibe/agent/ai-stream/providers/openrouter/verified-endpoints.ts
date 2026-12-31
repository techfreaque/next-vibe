/** Endpoint identity and public tariffs from OpenRouter's model endpoints API. */

export interface VerifiedEndpoint {
  readonly slug: string;
  readonly provider: string;
  readonly input: number;
  readonly output: number;
  readonly cached: number;
}

export interface VerifiedModelEndpoints {
  readonly datedModel: string;
  readonly quantization: string;
  readonly endpoints: readonly VerifiedEndpoint[];
}

// Use exact endpoint slugs. A bare provider slug also admits its variants.
// https://openrouter.ai/api/v1/models/moonshotai/kimi-k3-20260715/endpoints
const VERIFIED_MODELS = new Map<string, VerifiedModelEndpoints>([
  [
    "moonshotai/kimi-k3",
    {
      datedModel: "moonshotai/kimi-k3-20260715",
      quantization: "mxfp4",
      endpoints: [
        {
          slug: "wafer/us",
          provider: "Wafer",
          input: 0.517,
          output: 10.656,
          cached: 0.243,
        },
        {
          slug: "wafer/fast",
          provider: "Wafer",
          input: 0.153,
          output: 16,
          cached: 0.152,
        },
        {
          slug: "particle-ai/mxfp4",
          provider: "Particle AI",
          input: 2.28,
          output: 11.39,
          cached: 0.23,
        },
      ],
    },
  ],
]);

export function verifiedModelEndpoints(
  model: string,
): VerifiedModelEndpoints | undefined {
  return VERIFIED_MODELS.get(model);
}

/** The id the app asked for, when routing put a dated release in its place. */
export function askedModel(model: string): string {
  for (const [asked, { datedModel }] of VERIFIED_MODELS) {
    if (datedModel === model) {
      return asked;
    }
  }
  return model;
}
