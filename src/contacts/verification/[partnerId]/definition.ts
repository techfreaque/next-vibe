/** What the public registers said about one contact, check by check. */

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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";
import { verificationErrorTypes } from "../shared/errors";
import {
  EXAMPLE_COMPANY_ID,
  EXAMPLE_PARTNER_ID,
  EXAMPLE_RESULTS,
} from "../shared/examples";
import { verificationResultSchema } from "../shared/schema";

const ContactChecksWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ContactChecksWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["contacts", "verification", "[partnerId]"],
  aliases: ["contacts-verification-get"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "record.title",
  titleShort: "record.title",
  description: "record.description",
  category: "contacts",
  subCategory: "Contacts: Verification",
  icon: "user-check",
  tags: ["tags.verification", "tags.compliance", "tags.contacts"],
  ui: { kind: "record", recordOf: "partner-verification", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },

  fields: customWidgetObject({
    render: ContactChecksWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      partnerId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.partnerId",
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../partner/list/definition")).default.GET,
        labelField: "name",
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId",
        hidden: true,
        schema: z.uuid(),
      }),
      partnerName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.partnerName",
        schema: z.string(),
      }),
      results: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.results",
        schema: z.array(verificationResultSchema),
      }),
    },
  }),

  errorTypes: verificationErrorTypes,
  successTypes: {
    title: "record.title",
    description: "record.description",
  },
  examples: {
    urlPathParams: { default: { partnerId: EXAMPLE_PARTNER_ID } },
    responses: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        partnerName: "Example Supplies s.r.o.",
        results: EXAMPLE_RESULTS,
      },
    },
  },
});

export type ContactChecks = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
