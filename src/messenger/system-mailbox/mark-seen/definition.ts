import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  backButton,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { systemMailboxErrorTypes } from "../error-types";
import { scopedTranslation } from "../i18n";
import { uidValidityField } from "../mail-fields";

const MarkSeenWidget = lazyWidget(() => import("./widget"));

/**
 * IDs per request. The mailbox marks them in chunks over one connection, so
 * this only bounds one request; a larger list is refused with this number.
 * (It was 50, the chunk size: a 159-ID clean-up got that refusal at the top of
 * a long CLI hint and read as a silent no-op.)
 */
export const MARK_SEEN_MAX_UIDS = 5000;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["messenger", "system-mailbox", "mark-seen"],
  aliases: ["mail-mark-seen"] as const,
  title: "ops.markSeen.title",
  titleShort: "ops.markSeen.title",
  description: "ops.markSeen.description",
  category: "messenger",
  subCategory: "Messages",
  icon: "check",
  tags: ["tag"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],
  fields: customWidgetObject({
    render: MarkSeenWidget,
    usage: { request: "data", response: true } as const,
    children: {
      backButton: backButton(scopedTranslation, {
        usage: { request: "data", response: true },
      }),
      uidValidity: uidValidityField,
      messageUids: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT_ARRAY,
        label: "ops.markSeen.uids",
        description: "ops.markSeen.uidDescription",
        schema: z
          .array(
            z
              .string()
              .regex(/^[1-9]\d{0,9}$/)
              .refine((value) => Number(value) <= 4294967295),
          )
          .min(1)
          .max(MARK_SEEN_MAX_UIDS),
      }),
      markedUids: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ops.markSeen.marked",
        schema: z.array(z.number()),
      }),
      missingUids: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ops.markSeen.missing",
        schema: z.array(z.number()),
      }),
    },
  }),
  errorTypes: systemMailboxErrorTypes,
  successTypes: {
    title: "ops.markSeen.done",
    description: "ops.markSeen.doneDescription",
  },
  examples: {
    requests: { default: { uidValidity: 12345, messageUids: ["42", "88"] } },
    responses: { default: { markedUids: [42], missingUids: [88] } },
  },
});

const definitions = { POST };
export default definitions;
