import { z } from "zod";

import { LineTypeDB } from "../../enum";
import type { CoaJournalCreateRequestOutput } from "../create/definition";

export const templateNameSchema = z.string().trim().min(1).max(120);

export const templateLineSchema = z.object({
  accountId: z.uuid(),
  type: z.enum(LineTypeDB),
  amount: z.number().positive(),
  description: z.string().optional(),
});

export type TemplateLine = z.infer<typeof templateLineSchema>;

type JournalDefaults = Pick<
  CoaJournalCreateRequestOutput,
  "companyId" | "description" | "memo" | "lines"
>;

export function journalDraftFromTemplate(
  template: Omit<JournalDefaults, "lines"> & {
    currency: string;
    lines: readonly TemplateLine[];
  },
): JournalDefaults {
  return {
    companyId: template.companyId,
    description: template.description,
    memo: template.memo,
    lines: template.lines.map(({ accountId, type, amount, description }) => ({
      accountId,
      type,
      amount,
      description,
      currency: template.currency,
    })),
  };
}
