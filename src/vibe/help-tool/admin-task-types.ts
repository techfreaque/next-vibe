import { z } from "zod";

export const adminTaskSchema = z.object({
  key: z.string(),
  alias: z.string(),
  title: z.string(),
  description: z.string().optional(),
  scope: z.enum(["platform", "company"]),
  preset: z
    .enum(["today", "month", "companyMonth", "journalMonth", "topCustomers"])
    .optional(),
});

export type AdminTask = z.infer<typeof adminTaskSchema>;
