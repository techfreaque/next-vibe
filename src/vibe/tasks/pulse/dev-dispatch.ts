import { z } from "zod";

import { CountryLanguageValues } from "../../core/i18n/core/config";

export const DEV_PULSE_PATH = "/_vibe/internal/dev-pulse";
export const DEV_PULSE_TOKEN_ENV = "VIBE_INTERNAL_DEV_PULSE_TOKEN";
export const DEV_PULSE_TOKEN_HEADER = "x-vibe-dev-pulse-token";
export const DEV_PULSE_DRAIN_HEADER = "x-vibe-dev-pulse-drain";
export const DEV_PULSE_WORKER_HEADER = "x-vibe-dev-pulse-worker";
export const DEV_PULSE_BARRIER = "vibe:dev-pulse-barrier";

export const devPulseInput = z.strictObject({
  systemLocale: z.enum(CountryLanguageValues),
  overdueMs: z.number().int().positive().optional(),
});

export const devPulseSummary = z.object({
  tasksSucceeded: z.array(z.string()),
  tasksFailed: z.array(z.string()),
  tasksSkipped: z.array(z.string()),
  totalExecutionTimeMs: z.number(),
});

export type DevPulseInput = z.infer<typeof devPulseInput>;
export type DevPulseSummary = z.infer<typeof devPulseSummary>;
export type DevPulseDispatch = (
  input: DevPulseInput,
) => Promise<DevPulseSummary>;
