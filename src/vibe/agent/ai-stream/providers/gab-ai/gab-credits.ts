import { z } from "zod";

export const GAB_ARYA_PROVIDER_MODEL = "arya";
const decimalCredits = "(\\d+(?:\\.\\d+)?)";
const requiredFirst = new RegExp(
  `can use up to ${decimalCredits} credits based on its maximum output setting,?\\s*but only ${decimalCredits} credits are available`,
  "i",
);
const availableFirst = new RegExp(
  `(?:${decimalCredits} credits available|available:? ${decimalCredits}(?: credits)?),?\\s*(?:request )?required(?: up to)? ${decimalCredits}`,
  "i",
);

export function parseGabLowBalanceCredits(errorText: string): {
  readonly neededCredits: number;
  readonly availableCredits: number;
} | null {
  const match = requiredFirst.exec(errorText);
  const reverse = match ? null : availableFirst.exec(errorText);
  const neededCredits = Number(match?.[1] ?? reverse?.[3]);
  const availableCredits = Number(match?.[2] ?? reverse?.[1] ?? reverse?.[2]);
  return Number.isFinite(neededCredits) &&
    Number.isFinite(availableCredits) &&
    neededCredits > availableCredits &&
    availableCredits >= 0
    ? { neededCredits, availableCredits }
    : null;
}

const gabUsage = z.object({
  usage: z.object({ credits_used: z.number().nonnegative() }),
});

/** Gab reports the settled quota debit in its completion's usage object. */
export function readGabCredits(
  chunk: Parameters<typeof gabUsage.safeParse>[0],
): number | undefined {
  const parsed = gabUsage.safeParse(chunk);
  return parsed.success ? parsed.data.usage.credits_used : undefined;
}
