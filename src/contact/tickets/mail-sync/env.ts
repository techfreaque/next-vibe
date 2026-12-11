/**
 * Support Ticket Mail Sync Environment
 * The human support mailbox (the address customers write to and support
 * answers from in a mail client). The ticket mail sync reads its Sent folder
 * and INBOX (read-only) so replies written there land on the ticket. The
 * system mailbox (THEA_MAIL_*) is read as well; this one is optional.
 */

import "server-only";

import { defineEnv } from "next-vibe/env/define-env";
import { z } from "zod";

export const {
  env: ticketMailSyncEnv,
  schema: ticketMailSyncEnvSchema,
  examples: ticketMailSyncEnvExamples,
} = defineEnv({
  SUPPORT_MAIL_ADDRESS: {
    schema: z.string().optional(),
    example: "support@example.com",
    comment:
      "Human support mailbox (IMAP login). Its Sent folder and INBOX are read so replies sent from a mail client show on the ticket.",
    commented: true,
    fieldType: "email",
  },
  SUPPORT_MAIL_HOST: {
    schema: z.string().optional(),
    example: "mail.example.com",
    comment:
      "IMAP host of the support mailbox (993, SSL). Defaults to THEA_MAIL_HOST.",
    commented: true,
  },
  SUPPORT_MAIL_PASSWORD: {
    schema: z.string().optional(),
    example: "your-mailbox-password",
    comment: "Support mailbox password. Only used to read, never to send.",
    commented: true,
    sensitive: true,
  },
});
