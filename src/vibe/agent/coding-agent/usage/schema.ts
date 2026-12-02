import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";
import { z } from "zod";

import { scopedTranslation } from "../i18n";

export const { enum: QuotaProvider } = createEnumOptions(scopedTranslation, {
  CLAUDE_CODE: "claude-code",
  CODEX: "codex",
  ANTIGRAVITY_GOOGLE: "antigravity-google",
  ANTIGRAVITY_CLAUDE: "antigravity-claude",
});
export const quotaProviderSchema = z.enum(QuotaProvider);

export const quotaWindowSchema = z.object({
  usedPercent: z.number().min(0).max(100),
  resetsAt: z.string().nullable(),
  targetPercent: z.number().min(0).max(100).nullable(),
});
export type QuotaWindow = z.infer<typeof quotaWindowSchema>;
