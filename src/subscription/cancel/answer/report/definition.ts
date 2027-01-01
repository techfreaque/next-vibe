/** Mails the operators every new cancellation once its answer had time. */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods, WidgetType } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  objectField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { cancellationAnswerErrors } from "../errors";
import { scopedTranslation } from "../i18n";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["subscription", "cancel", "answer", "report"],
  aliases: ["cancellation-report"],
  title: "report.title",
  titleShort: "report.title",
  description: "report.description",
  icon: "mail",
  category: "payments",
  subCategory: "Management",
  tags: ["tool.tag"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],
  ui: { kind: "action", scope: "platform" },
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    usage: { response: true } as const,
    children: {
      sent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "report.sent",
        schema: z.number().int().nonnegative(),
      }),
    },
  }),
  errorTypes: cancellationAnswerErrors,
  successTypes: { title: "report.title", description: "report.description" },
  examples: { responses: { default: { sent: 1 } } },
});

export type CancellationReportResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
