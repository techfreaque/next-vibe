/**
 * Contact verification: rerun the register checks for contacts whose last
 * result is missing or old (before a payment run, or on a schedule).
 */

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
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";
import { verificationErrorTypes } from "../shared/errors";
import { EXAMPLE_COMPANY_ID, EXAMPLE_RESULTS } from "../shared/examples";
import { VERIFICATION_STALE_DAYS } from "../shared/profile";
import { verificationResultSchema } from "../shared/schema";

const VerificationRecheckWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VerificationRecheckWidget })),
);

/** Contacts one run checks at most (each one is several register calls). */
export const RECHECK_MAX_PARTNERS = 100;
export const RECHECK_DEFAULT_PARTNERS = 20;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contacts", "verification", "recheck"],
  aliases: ["contacts-verify-recheck"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "recheck.title" as const,
  titleShort: "recheck.titleShort" as const,
  description: "recheck.description" as const,
  category: "contacts",
  subCategory: "Contacts: Verification" as const,
  icon: "refresh-cw" as const,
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
    render: VerificationRecheckWidgetLazy,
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
      vendorsOnly: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.vendorsOnly" as const,
        schema: z.boolean().default(true),
      }),
      olderThanDays: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.olderThanDays" as const,
        placeholder: "placeholders.olderThanDays" as const,
        schema: z.coerce
          .number()
          .int()
          .min(0)
          .max(3650)
          .default(VERIFICATION_STALE_DAYS),
      }),
      limit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.limit" as const,
        placeholder: "placeholders.limit" as const,
        schema: z.coerce
          .number()
          .int()
          .min(1)
          .max(RECHECK_MAX_PARTNERS)
          .default(RECHECK_DEFAULT_PARTNERS),
      }),

      scopeCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      partnersChecked: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.partnersChecked" as const,
        schema: z.number().int().nonnegative(),
      }),
      partnersRemaining: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.partnersRemaining" as const,
        schema: z.number().int().nonnegative(),
      }),
      checked: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.checked" as const,
        schema: z.number().int().nonnegative(),
      }),
      warnings: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.warnings" as const,
        schema: z.number().int().nonnegative(),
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
    title: "recheck.success" as const,
    description: "recheck.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        vendorsOnly: true,
        olderThanDays: 30,
        limit: 20,
      },
    },
    responses: {
      default: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        partnersChecked: 1,
        partnersRemaining: 0,
        checked: 2,
        warnings: 1,
        results: EXAMPLE_RESULTS.filter((item) => item.id !== null),
      },
    },
  },
});

export type VerificationRecheckRequest = typeof POST.types.RequestOutput;
export type VerificationRecheckResponse = typeof POST.types.ResponseOutput;

export default { POST };
