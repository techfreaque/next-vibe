import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { Languages } from "next-vibe/core/i18n/core/config";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { paginationField } from "next-vibe/unified-ui/widgets/containers/pagination/types";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const render = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.NewsletterRecipientsWidget })),
);
const failure = { title: "title", description: "failed" } as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["newsletter", "recipients"],
  aliases: ["newsletter-recipients"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "newsletter",
  subCategory: "Subscriptions",
  icon: "users",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF],
  ui: { scope: "platform" },
  options: { formOptions: { autoSubmit: true, debounceMs: 250 } },
  fields: customWidgetObject({
    render,
    usage: { request: "data", response: true },
    children: {
      search: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "search",
        schema: z.string().trim().max(254).default(""),
      }),
      language: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "title",
        schema: z.enum(Languages).optional(),
      }),
      byLanguage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: z.array(
          z.object({ language: z.enum(Languages), count: z.number() }),
        ),
      }),
      audience: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: z.number(),
      }),
      recipients: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: z.array(
          z.object({ email: z.string(), language: z.enum(Languages) }),
        ),
      }),
      paginationInfo: paginationField(),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: failure,
    [EndpointErrorTypes.FORBIDDEN]: failure,
    [EndpointErrorTypes.SERVER_ERROR]: failure,
    [EndpointErrorTypes.UNKNOWN_ERROR]: failure,
    [EndpointErrorTypes.VALIDATION_FAILED]: failure,
    [EndpointErrorTypes.NOT_FOUND]: failure,
    [EndpointErrorTypes.CONFLICT]: failure,
    [EndpointErrorTypes.NETWORK_ERROR]: failure,
    [EndpointErrorTypes.UNSAVED_CHANGES]: failure,
  },
  successTypes: { title: "title", description: "description" },
  examples: {
    requests: {
      default: { search: "", paginationInfo: { page: 1, limit: 50 } },
    },
    responses: {
      default: {
        audience: 1,
        byLanguage: [{ language: Languages.EN, count: 1 }],
        recipients: [{ email: "reader@example.com", language: Languages.EN }],
        paginationInfo: { totalCount: 1, pageCount: 1 },
      },
    },
  },
});

export type NewsletterRecipientsInput = typeof GET.types.RequestOutput;
export type NewsletterRecipientsOutput = typeof GET.types.ResponseOutput;

const definitions = { GET };
export default definitions;
