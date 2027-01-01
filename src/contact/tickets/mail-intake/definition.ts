/**
 * Support ticket mail intake: customers answer ticket mails ("[#T-n]" in the
 * subject) and their answers land in the support mailbox. This reads the
 * unread ones and files each as the customer's message on its ticket when
 * the sender is the ticket's requester, then marks the mail read. Anything
 * else stays unread for support. Runs every 5 minutes as a cron task on the
 * production instance; admins can run it by hand (dry run: only report).
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  SUPPORT_TICKETS_MAIL_INTAKE_ALIAS,
  TICKET_MAIL_INTAKE_MAX_LIMIT,
} from "../constants";
import { ticketAdminChangeRoles, ticketErrorTypes } from "../fields";
import { scopedTranslation } from "../i18n";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contact", "tickets", "mail-intake"],
  aliases: [SUPPORT_TICKETS_MAIL_INTAKE_ALIAS],
  title: "mailIntake.title",
  titleShort: "mailIntake.titleShort",
  description: "mailIntake.description",
  category: "devTools",
  subCategory: "tasksCron",
  icon: "inbox",
  tags: ["tags.supportQueue"],
  allowedRoles: ticketAdminChangeRoles,
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "mailIntake.title",
    description: "mailIntake.description",
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { request: "data", response: true },
    children: {
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "mailIntake.dryRun.label",
        description: "mailIntake.dryRun.description",
        columns: 6,
        schema: z.boolean().optional().default(false),
      }),
      limit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "mailIntake.limit.label",
        description: "mailIntake.limit.description",
        columns: 6,
        schema: z
          .number()
          .int()
          .min(1)
          .max(TICKET_MAIL_INTAKE_MAX_LIMIT)
          .optional()
          .default(25),
      }),
      scanned: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "mailIntake.scanned",
        schema: z.number().int(),
      }),
      filed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "mailIntake.filed",
        schema: z.number().int(),
      }),
      skipped: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "mailIntake.skipped",
        schema: z.number().int(),
      }),
      ticketRefs: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "mailIntake.ticketRefs",
        schema: z.array(z.string()),
      }),
    },
  }),
  errorTypes: ticketErrorTypes,
  successTypes: {
    title: "mailIntake.success.title",
    description: "mailIntake.success.description",
  },
  examples: {
    requests: { default: { dryRun: false, limit: 25 } },
    responses: {
      default: {
        scanned: 3,
        filed: 2,
        skipped: 1,
        ticketRefs: ["T-42", "T-57"],
      },
    },
  },
});

export type SupportTicketsMailIntakeRequestOutput =
  typeof POST.types.RequestOutput;
export type SupportTicketsMailIntakeResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
