import { z } from "zod";

export const firstDayProgress = z.object({
  company: z
    .object({ id: z.uuid(), name: z.string(), country: z.string() })
    .optional(),
  appsSaved: z.boolean().optional(),
  booksReady: z.boolean().optional(),
  bank: z
    .object({
      amount: z.number(),
      date: z.iso.date(),
      entryId: z.uuid().optional(),
    })
    .optional(),
  warehouseId: z.uuid().optional(),
  stockConfirmed: z.boolean().optional(),
  stock: z
    .array(
      z.object({
        id: z.uuid(),
        name: z.string(),
        quantity: z.number(),
        taxRate: z.number(),
      }),
    )
    .optional(),
  invoiceId: z.uuid().optional(),
  issued: z.boolean().optional(),
});

export type FirstDayProgress = z.infer<typeof firstDayProgress>;

export function firstDayStep(progress: FirstDayProgress): number {
  if (!progress.company) {
    return 0;
  }
  if (!progress.appsSaved) {
    return 1;
  }
  if (!progress.bank || !progress.stockConfirmed) {
    return 2;
  }
  return progress.issued ? 4 : 3;
}

export function readFirstDayProgress(text: string | null): FirstDayProgress {
  if (!text) {
    return {};
  }
  try {
    const parsed = firstDayProgress.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}
