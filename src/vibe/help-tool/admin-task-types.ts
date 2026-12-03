import { z } from "zod";

export const adminStartViewSchema = z.enum([
  "all",
  "accountant",
  "ceo",
  "support",
]);

export type AdminStartView = z.infer<typeof adminStartViewSchema>;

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

export const adminHomeTasksSchema = z.record(
  adminStartViewSchema,
  z.array(adminTaskSchema),
);
