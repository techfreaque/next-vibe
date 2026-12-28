import { z } from "zod";

export const endedRouteCodeSchema = z.enum([
  "free_tier_ended",
  "model_not_found",
  "model_deprecated",
  "model_retired",
  "deprecated",
]);

export type EndedRouteCode = z.infer<typeof endedRouteCodeSchema>;

const endedRouteErrorSchema = z.object({
  error: z.object({ code: endedRouteCodeSchema }),
});

/** An explicit route lifecycle refusal. Generic 404s and all 5xx keep their
 * existing retry/failover behavior. An auth or quota refusal cannot retire a SKU.
 */
export function endedRouteCode(
  status: number | undefined,
  body: string | undefined,
): EndedRouteCode | undefined {
  if ((status !== 400 && status !== 404 && status !== 410) || !body) {
    return undefined;
  }
  try {
    return endedRouteErrorSchema.safeParse(JSON.parse(body)).data?.error.code;
  } catch {
    return undefined;
  }
}
