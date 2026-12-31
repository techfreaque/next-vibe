import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods, WidgetType } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { CREDIT_LIMIT_REQUESTS_ALIAS } from "../constants";
import {
  limitEndpointBase,
  limitExamples,
  limitRequestSchema,
} from "../fields";
import { scopedTranslation } from "../i18n";

const LimitRequests = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LimitRequests })),
);

const { GET } = createEndpoint({
  ...limitEndpointBase,
  method: Methods.GET,
  path: ["credits", "limits", "requests"],
  allowedRoles: [UserRole.ADMIN],
  aliases: [CREDIT_LIMIT_REQUESTS_ALIAS],
  title: "requests.title",
  titleShort: "requests.title",
  description: "requests.description",
  fields: customWidgetObject({
    render: LimitRequests,
    usage: { response: true },
    children: {
      requests: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.openRequests",
        schema: z.array(
          limitRequestSchema.extend({
            userId: z.uuid(),
            name: z.string(),
            email: z.string(),
          }),
        ),
      }),
    },
  }),
  examples: {
    responses: {
      default: {
        requests: [
          {
            ...limitExamples.request,
            userId: "8d6a3a52-6a3c-4c7e-a7c4-0f6b9a1c2d3e",
            name: "Anna Example",
            email: "anna@example.com",
          },
        ],
      },
    },
  },
});

const endpoints = { GET };
export default endpoints;
