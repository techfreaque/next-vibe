/** POST: write the two products the order page sells. */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { CloudPaymentMethod, CloudPaymentMethodDB } from "../enum";
import { scopedTranslation } from "../i18n";
import { CLOUD_EXAMPLE_IDS, cloudErrorTypes } from "../shared/endpoint-basics";

const CloudProductsWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CloudProductsWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibewerk", "cloud", "products"],
  aliases: ["vibewerk-cloud-products"],
  title: "products.title" as const,
  titleShort: "products.title" as const,
  description: "products.description" as const,
  category: "companies",
  subCategory: "Company Management",
  icon: "package" as const,
  tags: ["tags.cloud" as const],
  allowedRoles: [UserRole.ADMIN],
  fields: customWidgetObject({
    render: CloudProductsWidget,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId.label" as const,
        description: "fields.companyId.description" as const,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      methods: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.methods" as const,
        schema: z.array(z.enum(CloudPaymentMethodDB)),
      }),
    },
  }),
  errorTypes: cloudErrorTypes,
  successTypes: {
    title: "products.success.title" as const,
    description: "products.success.description" as const,
  },
  examples: {
    requests: { default: { companyId: CLOUD_EXAMPLE_IDS.company } },
    responses: { default: { methods: [CloudPaymentMethod.TRANSFER] } },
  },
});

export type CloudProductsRequest = typeof POST.types.RequestOutput;
export type CloudProductsResponse = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
