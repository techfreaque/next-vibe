/**
 * Contact verification: run the public-register checks for one contact.
 */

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

import { VerificationCheckKindDB, VerificationCheckKindOptions } from "../enum";
import { scopedTranslation } from "../i18n";
import { verificationErrorTypes } from "../shared/errors";
import {
  EXAMPLE_COMPANY_ID,
  EXAMPLE_PARTNER_ID,
  EXAMPLE_RESULTS,
} from "../shared/examples";
import { verificationResultSchema } from "../shared/schema";

const VerificationCheckWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VerificationCheckWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contacts", "verification", "check"],
  aliases: ["contacts-verify"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "check.title" as const,
  titleShort: "check.titleShort" as const,
  description: "check.description" as const,
  category: "contacts",
  subCategory: "Contacts: Verification" as const,
  icon: "user-check" as const,
  tags: [
    "tags.verification" as const,
    "tags.compliance" as const,
    "tags.contacts" as const,
  ],
  ui: { kind: "action", recordOf: "partner-verification", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, listDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../list/definition"),
        ]);
        await apiClient.refetchEndpointVariants(listDef.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: VerificationCheckWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      partnerId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.partnerId" as const,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../partner/list/definition")).default.GET,
        labelField: "name",
      }),
      checkKinds: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.MULTISELECT,
        label: "fields.checkKinds" as const,
        options: VerificationCheckKindOptions,
        schema: z.array(z.enum(VerificationCheckKindDB)).optional(),
      }),

      scopeCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      partnerName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.partnerName" as const,
        schema: z.string(),
      }),
      country: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.country" as const,
        schema: z.string().nullable(),
      }),
      results: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.results" as const,
        schema: z.array(verificationResultSchema),
      }),
    },
  }),
  errorTypes: verificationErrorTypes,
  successTypes: {
    title: "check.success" as const,
    description: "check.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        partnerId: EXAMPLE_PARTNER_ID,
      },
    },
    responses: {
      default: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        partnerName: "Example Supplies s.r.o.",
        country: "CZ",
        results: EXAMPLE_RESULTS,
      },
    },
  },
});

export type VerificationCheckRequest = typeof POST.types.RequestOutput;
export type VerificationCheckResponse = typeof POST.types.ResponseOutput;

export default { POST };
