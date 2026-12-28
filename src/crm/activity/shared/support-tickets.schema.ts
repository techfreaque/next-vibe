import { z } from "zod";

import { ContactStatusDB } from "@/contact/enum";

export const supportTicketActivitySchema = z.array(
  z.object({
    ticketRef: z.string(),
    status: z.enum(ContactStatusDB),
    lastActivityAt: z.iso.datetime(),
  }),
);

export type SupportTicketActivity = z.infer<
  typeof supportTicketActivitySchema
>[number];
