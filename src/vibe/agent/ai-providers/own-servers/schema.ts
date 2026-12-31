import { z } from "zod";

/** A model as the server names it, with what was found out about it. */
export const ownServerModelSchema = z.object({
  /** Catalog id people choose it by. */
  id: z.string(),
  remoteId: z.string(),
  name: z.string(),
  contextWindow: z.number(),
  usesTools: z.boolean(),
  readsImages: z.boolean(),
  /** USD per million tokens. 0: no cost entered. */
  inputCost: z.number(),
  outputCost: z.number(),
});

export const ownServerSchema = z.object({
  id: z.string(),
  name: z.string(),
  baseUrl: z.string(),
  hasKey: z.boolean(),
  models: z.array(ownServerModelSchema),
});
export type OwnServer = z.infer<typeof ownServerSchema>;

export const ownServerModelInputSchema = z.object({
  remoteId: z.string().min(1),
  name: z.string().trim().min(1).max(80).optional(),
  contextWindow: z.number().int().min(1000).max(20_000_000).optional(),
  usesTools: z.boolean().optional(),
  readsImages: z.boolean().optional(),
  inputCost: z.number().min(0).max(100_000).optional(),
  outputCost: z.number().min(0).max(100_000).optional(),
});
export type OwnServerModelInput = z.infer<typeof ownServerModelInputSchema>;
