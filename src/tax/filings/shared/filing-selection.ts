import { z } from "zod";

/** What the list hands back when a form asks for a filing. */
export const filingSelection = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  name: z.string(),
  artifactSha256: z.string().regex(/^[0-9a-f]{64}$/u),
});

export type FilingSelection = z.infer<typeof filingSelection>;
