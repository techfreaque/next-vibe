/**
 * Custom field shapes shared by the value endpoints (client-safe).
 */

import { customColumnSchema } from "next-vibe/core/definition/custom-columns";
import { z } from "zod";

/** A field as the record panel renders it: the list column plus "required". */
export const customFieldInputSchema = customColumnSchema.extend({
  required: z.boolean(),
});
export type CustomFieldInput = z.infer<typeof customFieldInputSchema>;

export const EXAMPLE_COMPANY_ID = "00000000-0000-0000-0000-000000000001";
export const EXAMPLE_RECORD_ID = "00000000-0000-0000-0000-000000000010";

export const EXAMPLE_FIELDS: CustomFieldInput[] = [
  {
    key: "region",
    label: "Region",
    kind: "choice",
    options: ["North", "South"],
    column: true,
    required: false,
  },
  {
    key: "contract_number",
    label: "Contract number",
    kind: "text",
    options: [],
    column: false,
    required: false,
  },
];
