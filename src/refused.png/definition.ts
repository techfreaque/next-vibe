/**
 * Link preview picture of one refusal index question.
 * GET /refused.png?question=<slug>&locale=<locale>
 * At the site root, because robots.txt closes /api to preview crawlers.
 */

import {
  REFUSAL_ERROR_TYPES,
  REFUSAL_SUCCESS_TYPES,
} from "next-vibe/agent/refusal-index/error-types";
import { scopedTranslation } from "next-vibe/agent/refusal-index/i18n";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  objectField,
  requestField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["refused.png"],
  http: { mount: "root" },
  aliases: ["refusal-index-share-image"],
  allowedRoles: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.AI_TOOL_OFF,
  ] as const,

  title: "answers.image.title" as const,
  titleShort: "answers.image.title" as const,
  description: "answers.image.description" as const,
  icon: "image",
  category: "ai",
  subCategory: "Inference",
  tags: ["tags.refusalIndex" as const],

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data" } as const,
    children: {
      question: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "answers.question.fields.slug.label" as const,
        description: "answers.question.fields.slug.description" as const,
        schema: z.string().min(1).max(120),
      }),
      locale: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "answers.image.locale" as const,
        schema: z.string().optional(),
      }),
    },
  }),

  errorTypes: REFUSAL_ERROR_TYPES,
  successTypes: REFUSAL_SUCCESS_TYPES,

  examples: {
    requests: {
      default: { question: "history-tiananmen-1989", locale: "en-GLOBAL" },
    },
  },
});

export default { GET };
